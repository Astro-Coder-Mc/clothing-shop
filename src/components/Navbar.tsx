import { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { GeometricMark } from './GeometricMark';

export type AppRoute =
  | 'home'
  | 'shop'
  | 'collections'
  | 'about'
  | 'contact'
  | 'product'
  | 'checkout'
  | 'account'
  | 'admin';

interface NavbarProps {
  brandName: string;
  activeRoute: AppRoute;
  cartCount: number;
  wishlistCount: number;
  customerSignedIn: boolean;
  onNavigate: (route: AppRoute, options?: { category?: string; search?: string }) => void;
  onOpenCart: () => void;
}

export function Navbar({
  brandName,
  activeRoute,
  cartCount,
  wishlistCount,
  customerSignedIn,
  onNavigate,
  onOpenCart,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleLinkClick = (route: AppRoute) => {
    setMobileOpen(false);
    setSearchOpen(false);
    onNavigate(route);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    setMobileOpen(false);
    onNavigate('shop', { search: searchTerm.trim() });
  };

  const navItems: { label: string; route: AppRoute }[] = [
    { label: 'Home', route: 'home' },
    { label: 'Shop', route: 'shop' },
    { label: 'Collections', route: 'collections' },
    { label: 'About Us', route: 'about' },
    { label: 'Contact', route: 'contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F4F1EA]/95 backdrop-blur-md border-b border-[#151515]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Left: Geometric Uzbek mark + Brand Name */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 -ml-2 text-[#151515] hover:text-[#641F2C] transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-2.5 text-[#151515] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GeometricMark className="w-7 h-7 text-[#641F2C]" strokeColor="#641F2C" />
            <span className="font-editorial text-2xl font-semibold tracking-[0.14em] uppercase">
              {brandName}
            </span>
          </button>
        </div>

        {/* Center: Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive =
              activeRoute === item.route ||
              (item.route === 'shop' && activeRoute === 'product');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`relative py-1 text-xs font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#641F2C]'
                    : 'text-[#252525] hover:text-[#151515]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#641F2C]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Search, Account, Wishlist, Shopping Bag */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search catalog"
            aria-expanded={searchOpen}
            className="p-2 text-[#151515] hover:text-[#641F2C] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('account')}
            aria-label={customerSignedIn ? 'Open customer account' : 'Sign in or open account'}
            className="relative p-2 text-[#151515] hover:text-[#641F2C] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('account')}
            aria-label={`View wishlist (${wishlistCount} saved)`}
            className="relative p-2 text-[#151515] hover:text-[#641F2C] transition-colors min-w-[40px] min-h-[40px] hidden sm:flex items-center justify-center cursor-pointer"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.75} />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1 text-[10px] font-mono tabular-nums text-[#641F2C] font-semibold">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag (${cartCount} items)`}
            className="relative flex items-center gap-1.5 pl-2 pr-2.5 py-2 text-[#151515] hover:text-[#641F2C] transition-colors min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
            <span
              data-testid="cart-badge-count"
              className="text-xs font-mono tabular-nums font-medium bg-[#151515] text-[#F4F1EA] px-1.5 py-0.5 min-w-[20px] text-center transition-transform"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Minimal Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#151515]/10 bg-[#F4F1EA]">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3"
          >
            <label htmlFor="header-search-input" className="sr-only">
              Search pieces
            </label>
            <Search className="w-4 h-4 text-[#252525]/60 shrink-0" />
            <input
              id="header-search-input"
              type="search"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search oversized tees, ikat hoodies, cargo pants..."
              className="flex-1 bg-transparent text-sm text-[#151515] placeholder:text-[#252525]/50 focus:outline-none py-1"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#151515] text-[#F4F1EA] text-xs tracking-wider uppercase font-medium hover:bg-[#641F2C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1.5 text-[#252525] hover:text-[#151515]"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#151515]/10 bg-[#F4F1EA] px-6 py-6 space-y-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`text-left py-2 text-sm tracking-[0.14em] uppercase font-medium border-b border-[#151515]/10 ${
                  activeRoute === item.route ? 'text-[#641F2C]' : 'text-[#151515]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLinkClick('account')}
              className="text-left py-2 text-sm tracking-[0.14em] uppercase font-medium border-b border-[#151515]/10 text-[#151515]"
            >
              Account & Wishlist ({wishlistCount})
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className="text-left py-2 text-xs tracking-[0.14em] uppercase font-medium text-[#252525]/70"
            >
              Atelier Admin Portal
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
