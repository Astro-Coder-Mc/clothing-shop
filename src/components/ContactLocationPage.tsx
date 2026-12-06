import { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { Clock, ExternalLink, Instagram, MapPin, Phone, Send } from 'lucide-react';
import type { SiteSettings } from '../types';
import { formatUZS } from '../utils/commerce';
import { storeApi } from '../api/client';

interface ContactLocationPageProps {
  settings: SiteSettings;
  onOpenAdmin: () => void;
}

const TASHKENT_CENTER = { lat: 41.2995, lng: 69.2401 };

function StoreMarker({
  lat,
  lng,
  brandName,
  address,
  hours,
}: {
  lat: number;
  lng: number;
  brandName: string;
  address: string;
  hours: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        onClick={() => setInfoOpen((prev) => !prev)}
        title={`${brandName} Showroom`}
      >
        <Pin background="#641F2C" borderColor="#151515" glyphColor="#F4F1EA" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)}>
          <div className="p-1 text-xs text-[#151515] space-y-1 max-w-[200px]">
            <p className="font-semibold uppercase tracking-wider">{brandName} Flagship</p>
            <p>{address}</p>
            <p className="text-[#252525]/70">{hours}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ContactLocationPage({ settings, onOpenAdmin }: ContactLocationPageProps) {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const hasRealPin =
    settings.locationConfigured &&
    settings.storeAddress.trim().length > 0 &&
    typeof settings.storeLat === 'number' &&
    typeof settings.storeLng === 'number';

  const mapCenter = hasRealPin
    ? { lat: settings.storeLat!, lng: settings.storeLng! }
    : TASHKENT_CENTER;

  const [trackCode, setTrackCode] = useState('');
  const [trackResult, setTrackResult] = useState<Awaited<
    ReturnType<typeof storeApi.trackOrder>
  >['order'] | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackResult(null);
    if (!trackCode.trim()) return;
    try {
      const res = await storeApi.trackOrder(trackCode.trim());
      setTrackResult(res.order);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Order not found.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <div className="border-b border-[#151515]/15 pb-8">
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#151515] font-semibold">
          ATELIER LOCATION & CONTACT
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#252525]/80 max-w-2xl">
          Dedicated concierge support and nationwide delivery across Uzbekistan.
        </p>
      </div>

      {/* Contact Grid + Google Maps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-5 space-y-6 border border-[#151515]/15 bg-[#E9E2D5]/35 p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#641F2C] flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>Physical Showroom Address</span>
              </h2>
              {hasRealPin ? (
                <p className="mt-2 text-base font-medium text-[#151515]">
                  {settings.storeAddress}, {settings.storeCity}, Uzbekistan
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  <p className="text-sm text-[#252525]/80">
                    Physical showroom address has not been published yet. Store administrators can set the exact address and map coordinates at any time.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-xs uppercase tracking-wider font-semibold text-[#641F2C] underline cursor-pointer"
                  >
                    Configure Store Address in Admin Dashboard
                  </button>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#151515]/10">
              <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#151515] flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Opening Hours</span>
              </h3>
              <p className="mt-1.5 text-sm text-[#252525]">{settings.openingHours}</p>
            </div>

            <div className="pt-4 border-t border-[#151515]/10 space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#641F2C]" />
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                  className="hover:text-[#641F2C] font-mono tabular-nums"
                >
                  {settings.contactPhone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Send className="w-4 h-4 text-[#641F2C]" />
                <a
                  href={`https://t.me/${settings.telegramHandle.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#641F2C] inline-flex items-center gap-1"
                >
                  <span>Telegram: {settings.telegramHandle}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Instagram className="w-4 h-4 text-[#641F2C]" />
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#641F2C] inline-flex items-center gap-1"
                >
                  <span>Instagram: {settings.instagramHandle}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#151515]/10 text-xs text-[#252525]/75">
            Customer Support: {settings.supportEmail}
          </div>
        </div>

        {/* Interactive Google Map */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="w-full h-[380px] lg:flex-1 min-h-[380px] border border-[#151515]/15 bg-[#E9E2D5] relative overflow-hidden">
            {mapsApiKey ? (
              <APIProvider apiKey={mapsApiKey} language="en" region="UZ">
                <GoogleMap
                  defaultCenter={mapCenter}
                  center={mapCenter}
                  defaultZoom={hasRealPin ? 15 : 12}
                  zoom={hasRealPin ? 15 : 12}
                  mapId="DEMO_MAP_ID"
                  gestureHandling="greedy"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  {hasRealPin && (
                    <StoreMarker
                      lat={settings.storeLat!}
                      lng={settings.storeLng!}
                      brandName={settings.brandName}
                      address={settings.storeAddress}
                      hours={settings.openingHours}
                    />
                  )}
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <MapPin className="w-8 h-8 text-[#641F2C] mb-3" />
                <p className="font-editorial text-2xl text-[#151515]">
                  Google Maps Key Required
                </p>
                <p className="text-xs text-[#252525]/75 mt-2 max-w-sm">
                  Set VITE_GOOGLE_MAPS_API_KEY in environment secrets to load the interactive Uzbekistan map.
                </p>
              </div>
            )}
          </div>

          {!hasRealPin && mapsApiKey && (
            <p className="bg-[#E9E2D5]/55 border border-[#151515]/15 px-4 py-2.5 text-xs text-[#252525]/85">
              Showing {settings.storeCity} service overview. No store pin is displayed until an official showroom address and coordinates are configured in Admin.
            </p>
          )}
        </div>
      </div>

      {/* Delivery Coverage & Order Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-editorial text-3xl text-[#151515] font-semibold">
            UZBEKISTAN DELIVERY COVERAGE
          </h2>
          <p className="text-sm text-[#252525]/80">
            Delivery fees and estimated transit windows across supported regions.
          </p>
          <div className="overflow-x-auto border border-[#151515]/15">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#E9E2D5]/70 uppercase tracking-wider text-[#151515]">
                <tr>
                  <th className="px-4 py-3">Region / City</th>
                  <th className="px-4 py-3">Regional Surcharge</th>
                  <th className="px-4 py-3">Estimated Transit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#151515]/10">
                {settings.deliveryRegions.map((reg) => (
                  <tr key={reg.id}>
                    <td className="px-4 py-3 font-medium text-[#151515]">{reg.name}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {reg.extraFeeUZS === 0 ? 'Standard Base Rate' : `+${formatUZS(reg.extraFeeUZS)}`}
                    </td>
                    <td className="px-4 py-3 text-[#252525]/80">{reg.eta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Quick Public Order Tracker */}
        <section className="lg:col-span-5 border border-[#151515]/15 bg-[#E9E2D5]/30 p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-[#151515] font-semibold">
            TRACK AN ORDER
          </h2>
          <p className="text-xs text-[#252525]/75">
            Enter your order number (e.g. NQ-1001) to view real-time status.
          </p>
          <form onSubmit={handleTrackOrder} className="flex gap-2">
            <label htmlFor="track-order-input" className="sr-only">
              Order number
            </label>
            <input
              id="track-order-input"
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="NQ-1001"
              className="flex-1 px-3 py-2.5 border border-[#151515]/25 bg-[#F4F1EA] text-xs font-mono uppercase focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
            >
              Track
            </button>
          </form>
          {trackError && <p className="text-xs text-[#641F2C]">{trackError}</p>}
          {trackResult && (
            <div className="p-4 bg-[#F4F1EA] border border-[#151515]/15 space-y-2 text-xs">
              <div className="flex justify-between font-semibold">
                <span className="font-mono">{trackResult.orderNumber}</span>
                <span className="text-[#172B24] uppercase">
                  {trackResult.orderStatus.replace('_', ' ')}
                </span>
              </div>
              <p className="text-[#252525]/80">
                Payment: {trackResult.paymentStatus.replace('_', ' ').toUpperCase()} · Region:{' '}
                {trackResult.regionName}
              </p>
              <p className="font-mono tabular-nums font-medium">
                Total: {formatUZS(trackResult.totalUZS)}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
