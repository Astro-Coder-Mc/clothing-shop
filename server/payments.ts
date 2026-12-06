import crypto from 'node:crypto';
import type { Order, PaymentGatewayStatus, PaymentMethodId } from '../src/types.ts';

export function getPaymentGatewayStatus(): PaymentGatewayStatus {
  const paymeConfigured = Boolean(
    process.env.PAYME_MERCHANT_ID?.trim() && process.env.PAYME_SECRET_KEY?.trim()
  );
  const clickConfigured = Boolean(
    process.env.CLICK_SERVICE_ID?.trim() &&
      process.env.CLICK_MERCHANT_ID?.trim() &&
      process.env.CLICK_SECRET_KEY?.trim()
  );
  const cardGatewayConfigured = Boolean(process.env.CARD_GATEWAY_API_KEY?.trim());
  const smsConfigured = Boolean(process.env.ESKIZ_SMS_TOKEN?.trim());
  const emailConfigured = Boolean(
    process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()
  );

  return {
    paymeConfigured,
    clickConfigured,
    cardGatewayConfigured,
    smsConfigured,
    emailConfigured,
    requiredEnv: {
      payme: ['PAYME_MERCHANT_ID', 'PAYME_SECRET_KEY'],
      click: ['CLICK_SERVICE_ID', 'CLICK_MERCHANT_ID', 'CLICK_SECRET_KEY'],
      card: ['CARD_GATEWAY_API_KEY'],
      notifications: ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'ESKIZ_SMS_TOKEN'],
    },
  };
}

export interface PaymentInitResult {
  gatewayConnected: boolean;
  redirectUrl: string | null;
  message: string;
  requiredCredentials?: string[];
}

export function initializePaymentForOrder(
  order: Order,
  method: PaymentMethodId,
  appUrl: string
): PaymentInitResult {
  const status = getPaymentGatewayStatus();

  if (method === 'cash_on_delivery' || method === 'cash_on_pickup') {
    return {
      gatewayConnected: true,
      redirectUrl: null,
      message: 'Cash order registered with pending payment status.',
    };
  }

  if (method === 'payme') {
    if (!status.paymeConfigured) {
      return {
        gatewayConnected: false,
        redirectUrl: null,
        message:
          'Payme Merchant API credentials are not configured on the server. Order saved as awaiting gateway payment.',
        requiredCredentials: status.requiredEnv.payme,
      };
    }
    // Payme Checkout URL specification: base64("m=<MERCHANT_ID>;ac.order_id=<ORDER_NUMBER>;a=<AMOUNT_TIYIN>;c=<RETURN_URL>")
    const amountTiyin = Math.round(order.totalUZS * 100);
    const params = `m=${process.env.PAYME_MERCHANT_ID!.trim()};ac.order_id=${order.orderNumber};a=${amountTiyin};c=${encodeURIComponent(appUrl)}`;
    const encoded = Buffer.from(params, 'utf8').toString('base64');
    return {
      gatewayConnected: true,
      redirectUrl: `https://checkout.paycom.uz/${encoded}`,
      message: 'Payme checkout link generated.',
    };
  }

  if (method === 'click') {
    if (!status.clickConfigured) {
      return {
        gatewayConnected: false,
        redirectUrl: null,
        message:
          'Click Merchant API credentials are not configured on the server. Order saved as awaiting gateway payment.',
        requiredCredentials: status.requiredEnv.click,
      };
    }
    const qs = new URLSearchParams({
      service_id: process.env.CLICK_SERVICE_ID!.trim(),
      merchant_id: process.env.CLICK_MERCHANT_ID!.trim(),
      amount: String(order.totalUZS),
      transaction_param: order.orderNumber,
      return_url: appUrl,
    });
    return {
      gatewayConnected: true,
      redirectUrl: `https://my.click.uz/services/pay?${qs.toString()}`,
      message: 'Click checkout link generated.',
    };
  }

  // Online card methods (Uzcard, Humo, Visa, Mastercard) via configured acquiring gateway
  if (!status.cardGatewayConfigured) {
    return {
      gatewayConnected: false,
      redirectUrl: null,
      message:
        'Online card acquiring gateway credentials (Uzcard/Humo/Visa/Mastercard) are not configured on the server. Order saved as awaiting gateway payment.',
      requiredCredentials: status.requiredEnv.card,
    };
  }

  return {
    gatewayConnected: true,
    redirectUrl: null,
    message: 'Card gateway session initialized.',
  };
}

export function verifyPaymeBasicAuth(authHeader: string | undefined): boolean {
  const secret = process.env.PAYME_SECRET_KEY?.trim();
  if (!secret || !authHeader || !authHeader.startsWith('Basic ')) return false;
  try {
    const decoded = Buffer.from(authHeader.slice(6).trim(), 'base64').toString('utf8');
    const [login, key] = decoded.split(':');
    if (login !== 'Paycom' || !key) return false;
    const a = Buffer.from(key, 'utf8');
    const b = Buffer.from(secret, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function verifyClickSignature(payload: {
  click_trans_id?: string | number;
  service_id?: string | number;
  merchant_trans_id?: string;
  merchant_prepare_id?: string | number;
  amount?: string | number;
  action?: string | number;
  sign_time?: string;
  sign_string?: string;
}): boolean {
  const secret = process.env.CLICK_SECRET_KEY?.trim();
  if (!secret || !payload.sign_string) return false;
  const preparePart =
    String(payload.action) === '1' && payload.merchant_prepare_id !== undefined
      ? String(payload.merchant_prepare_id)
      : '';
  const raw = `${payload.click_trans_id ?? ''}${payload.service_id ?? ''}${secret}${payload.merchant_trans_id ?? ''}${preparePart}${payload.amount ?? ''}${payload.action ?? ''}${payload.sign_time ?? ''}`;
  const expected = crypto.createHash('md5').update(raw).digest('hex');
  return expected.toLowerCase() === String(payload.sign_string).toLowerCase();
}
