import { useState } from 'react';
import { X } from 'lucide-react';
import type { SiteSettings } from '../types';
import { GeometricMark } from './GeometricMark';
import type { AppRoute } from './Navbar';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (route: AppRoute, options?: { category?: string }) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const [infoModal, setInfoModal] = useState<
    null | 'delivery' | 'returns' | 'size' | 'privacy' | 'terms'
  >(null);

  return (
    <footer className="bg-[#151515] text-[#E9E2D5] border-t border-[#151515]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E9E2D5]/15">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5 text-[#F4F1EA]">
              <GeometricMark className="w-7 h-7" strokeColor="#E9E2D5" />
              <span className="font-editorial text-2xl font-semibold tracking-[0.14em] uppercase">
                {settings.brandName}
              </span>
            </div>
            <p className="text-xs text-[#E9E2D5]/75 leading-relaxed max-w-sm">
              {settings.tagline} Contemporary oversized streetwear uniting Uzbek ikat heritage, geometric girih artistry, and heavyweight textiles.
            </p>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-2 space-y-3 text-xs">
            <h3 className="uppercase tracking-[0.16em] font-semibold text-[#F4F1EA]">Shop</h3>
            <ul className="space-y-2 text-[#E9E2D5]/75">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', { category: 'T-SHIRTS' })}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Oversized T-Shirts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', { category: 'HOODIES' })}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Ikat Hoodies
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', { category: 'JACKETS' })}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Streetwear Jackets
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', { category: 'CARGO PANTS' })}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Cargo Pants
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', { category: 'JEANS' })}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Baggy Jeans
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="md:col-span-3 space-y-3 text-xs">
            <h3 className="uppercase tracking-[0.16em] font-semibold text-[#F4F1EA]">
              Client Care
            </h3>
            <ul className="space-y-2 text-[#E9E2D5]/75">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Customer Support & Location
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('delivery')}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Delivery Information
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('returns')}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Returns and Exchanges
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('size')}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Size Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Atelier Admin Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Social & Legal */}
          <div className="md:col-span-3 space-y-3 text-xs">
            <h3 className="uppercase tracking-[0.16em] font-semibold text-[#F4F1EA]">
              Connect
            </h3>
            <ul className="space-y-2 text-[#E9E2D5]/75">
              <li>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F4F1EA]"
                >
                  Instagram ({settings.instagramHandle})
                </a>
              </li>
              <li>
                <a
                  href={`https://t.me/${settings.telegramHandle.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F4F1EA]"
                >
                  Telegram ({settings.telegramHandle})
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('privacy')}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('terms')}
                  className="hover:text-[#F4F1EA] cursor-pointer"
                >
                  Terms and Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#E9E2D5]/60">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
          </p>
          <p>Uzbekistan · Designed with Heritage</p>
        </div>
      </div>

      {infoModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-[#F4F1EA] text-[#151515] max-w-lg w-full p-6 border border-[#151515]/20 space-y-4">
            <div className="flex items-center justify-between border-b border-[#151515]/15 pb-3">
              <h3 className="font-editorial text-2xl font-semibold uppercase">
                {infoModal === 'delivery' && 'Delivery Information'}
                {infoModal === 'returns' && 'Returns & Exchanges'}
                {infoModal === 'size' && 'Oversized Size Guide (cm)'}
                {infoModal === 'privacy' && 'Privacy Policy'}
                {infoModal === 'terms' && 'Terms & Conditions'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close modal"
                className="p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-[#252525]/85 space-y-2 leading-relaxed">
              {infoModal === 'delivery' && (
                <p>
                  We deliver across Tashkent, Samarkand, Bukhara, Andijan, Namangan, Fergana, and all regions of Uzbekistan via Home Delivery, Express Courier, and Store Pickup.
                </p>
              )}
              {infoModal === 'returns' && (
                <p>
                  Items may be exchanged for size or returned within 14 calendar days of receipt provided garments remain unworn, unwashed, and with original woven tags attached.
                </p>
              )}
              {infoModal === 'size' && (
                <p>
                  XS (Chest 114 / Length 68) · S (118 / 70) · M (124 / 73) · L (130 / 75) · XL (136 / 78) · XXL (142 / 80). Cut in a contemporary oversized silhouette.
                </p>
              )}
              {infoModal === 'privacy' && (
                <p>
                  Customer contact details, addresses, and order records are used strictly for order fulfillment, delivery coordination, and optional account history. Payment credentials are processed solely through verified payment providers.
                </p>
              )}
              {infoModal === 'terms' && (
                <p>
                  All prices are listed in Uzbekistani Som (UZS). Online orders are subject to inventory verification at dispatch. Interactive store map features use Google Maps Platform subject to Google Maps Terms of Service.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
