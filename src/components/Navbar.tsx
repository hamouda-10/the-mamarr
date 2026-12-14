import React from 'react';
import { Search, Heart, ShoppingBag, PackageCheck } from 'lucide-react';

interface NavbarProps {
  isSolid: boolean;
  activeView: 'gallery' | 'list' | 'product';
  cartCount: number;
  wishlistCount: number;
  ordersCount: number;
  onGoGallery: () => void;
  onGoList: () => void;
  onOpenStories: () => void;
  onOpenShippingInfo: () => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isSolid,
  activeView,
  cartCount,
  wishlistCount,
  ordersCount,
  onGoGallery,
  onGoList,
  onOpenStories,
  onOpenShippingInfo,
  onOpenSearch,
  onOpenWishlist,
  onOpenOrders,
  onOpenCart,
}) => {
  return (
    <header
      className="fixed top-0 inset-x-0 z-30 flex items-center justify-between transition-[background-color,border-color] duration-300"
      style={{
        height: 'max(52px, calc(58 * var(--u)))',
        paddingInline: 'max(16px, calc(27 * var(--u)))',
        backgroundColor: isSolid ? 'var(--page)' : 'transparent',
        borderBottom: isSolid ? '1px solid var(--ink-15)' : '1px solid transparent',
      }}
    >
      {/* Right side in RTL: Brand Logo + Navigation Links */}
      <div className="flex items-center gap-5 md:gap-8 min-w-0">
        <button
          type="button"
          onClick={onGoGallery}
          className="nav-stagger font-ruqaa font-bold whitespace-nowrap shrink-0 text-right hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{
            ['--d' as string]: '480ms',
            fontSize: 'max(20px, calc(24 * var(--u)))',
            letterSpacing: '-0.01em',
          }}
        >
          رواق الحكايات
        </button>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-6"
          style={{ fontSize: 'max(13px, calc(14 * var(--u)))' }}
        >
          <button
            type="button"
            onClick={onGoGallery}
            className={`nav-stagger whitespace-nowrap shrink-0 min-h-[24px] py-1 transition-opacity ${
              activeView === 'gallery'
                ? 'opacity-100 font-semibold border-b border-[var(--ink)]'
                : 'opacity-80 hover:opacity-100'
            }`}
            style={{ ['--d' as string]: '530ms' }}
          >
            المعرض
          </button>
          <button
            type="button"
            onClick={onGoList}
            className={`nav-stagger whitespace-nowrap shrink-0 min-h-[24px] py-1 transition-opacity ${
              activeView === 'list'
                ? 'opacity-100 font-semibold border-b border-[var(--ink)]'
                : 'opacity-80 hover:opacity-100'
            }`}
            style={{ ['--d' as string]: '580ms' }}
          >
            المتجر
          </button>
          <button
            type="button"
            onClick={onOpenStories}
            className="nav-stagger whitespace-nowrap shrink-0 min-h-[24px] py-1 opacity-80 hover:opacity-100 transition-opacity"
            style={{ ['--d' as string]: '630ms' }}
          >
            الحكايات
          </button>
          <button
            type="button"
            onClick={onOpenShippingInfo}
            className="nav-stagger whitespace-nowrap shrink-0 min-h-[24px] py-1 opacity-80 hover:opacity-100 transition-opacity"
            style={{ ['--d' as string]: '680ms' }}
          >
            الدفع والشحن
          </button>
        </nav>
      </div>

      {/* Left side in RTL: Search, EGP Currency, Orders, Wishlist, Bag */}
      <div className="flex items-center gap-2.5 md:gap-3.5 shrink-0">
        {/* Search trigger pill */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="nav-stagger hidden md:flex items-center justify-between rounded-full border transition-colors hover:bg-[var(--ink)]/5"
          style={{
            ['--d' as string]: '720ms',
            width: 'max(148px, calc(168 * var(--u)))',
            height: 'max(28px, calc(29 * var(--u)))',
            borderColor: 'var(--ink-35)',
            paddingInline: '10px',
          }}
          aria-label="ابحث في اللوحات والحكايات"
        >
          <span className="flex items-center gap-1.5 text-[var(--ink-60)] text-xs whitespace-nowrap">
            <Search className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
            <span>ابحث عن لوحة…</span>
          </span>
          <kbd
            className="font-mono-meta text-[10px] px-1 py-0.5 rounded border text-[var(--ink-60)]"
            style={{ borderColor: 'var(--ink-15)' }}
          >
            ⌘K
          </kbd>
        </button>

        {/* EGP Currency indicator */}
        <button
          type="button"
          onClick={onOpenShippingInfo}
          className="nav-stagger hidden sm:inline-flex items-center gap-1 rounded-full border px-2.5 whitespace-nowrap shrink-0 hover:bg-[var(--ink)]/5 transition-colors"
          style={{
            ['--d' as string]: '760ms',
            height: 'max(28px, calc(29 * var(--u)))',
            borderColor: 'var(--ink-35)',
            fontSize: 'max(11px, calc(11 * var(--u)))',
          }}
          title="جميع الأسعار بالجنيه المصري"
        >
          <span className="font-semibold">ج.م</span>
          <span className="font-mono-meta text-[10px] opacity-65">EGP</span>
        </button>

        {/* Mobile Search icon */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="nav-stagger md:hidden flex items-center justify-center w-9 h-9 rounded-full hover:bg-[var(--ink)]/5 transition-colors"
          style={{ ['--d' as string]: '740ms' }}
          aria-label="بحث"
        >
          <Search className="w-[18px] h-[18px]" strokeWidth={1.7} />
        </button>

        {/* Orders history icon */}
        <button
          type="button"
          onClick={onOpenOrders}
          className="nav-stagger relative hidden sm:flex items-center justify-center rounded-full hover:bg-[var(--ink)]/5 transition-colors"
          style={{
            ['--d' as string]: '800ms',
            width: 'max(30px, calc(30 * var(--u)))',
            height: 'max(30px, calc(30 * var(--u)))',
          }}
          aria-label="طلباتي السابقة"
          title="طلباتي السابقة"
        >
          <PackageCheck className="w-[18px] h-[18px]" strokeWidth={1.65} />
          {ordersCount > 0 && (
            <span
              className="absolute -top-0.5 -left-0.5 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center font-mono-meta text-[9px] font-medium"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              {ordersCount}
            </span>
          )}
        </button>

        {/* Wishlist icon */}
        <button
          type="button"
          onClick={onOpenWishlist}
          className="nav-stagger relative hidden sm:flex items-center justify-center rounded-full hover:bg-[var(--ink)]/5 transition-colors"
          style={{
            ['--d' as string]: '840ms',
            width: 'max(30px, calc(30 * var(--u)))',
            height: 'max(30px, calc(30 * var(--u)))',
          }}
          aria-label="اللوحات المفضلة"
          title="اللوحات المفضلة"
        >
          <Heart className="w-[18px] h-[18px]" strokeWidth={1.65} />
          {wishlistCount > 0 && (
            <span
              className="absolute -top-0.5 -left-0.5 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center font-mono-meta text-[9px] font-medium"
              style={{ backgroundColor: 'var(--ink)', color: 'var(--wall)' }}
            >
              {wishlistCount}
            </span>
          )}
        </button>

        {/* Shopping Bag icon with count badge */}
        <button
          type="button"
          onClick={onOpenCart}
          className="nav-stagger relative flex items-center justify-center rounded-full hover:bg-[var(--ink)]/5 transition-colors"
          style={{
            ['--d' as string]: '880ms',
            width: 'max(32px, calc(32 * var(--u)))',
            height: 'max(32px, calc(32 * var(--u)))',
          }}
          aria-label="حقيبة التسوق"
          title="حقيبة التسوق"
        >
          <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.65} />
          {cartCount > 0 && (
            <span
              className="absolute -top-0.5 -left-0.5 min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center font-mono-meta text-[10px] font-medium"
              style={{ backgroundColor: 'var(--ink)', color: 'var(--pill-ink)' }}
            >
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
