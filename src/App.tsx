import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  ARTWORKS,
  ArtworkItem,
  CartItem,
  FRAME_OPTIONS,
  OrderRecord,
  PAPER_OPTIONS,
  SIGNATURE_OPTIONS,
  SIZE_OPTIONS,
  formatEgp,
} from './data/artworks';
import { Gallery3D, Gallery3DHandle, ProjectedRect } from './components/Gallery3D';
import { Navbar } from './components/Navbar';
import { ProductPage } from './components/ProductPage';
import { ShopListView } from './components/ShopListView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import {
  OrdersModal,
  PaymentShippingModal,
  SearchModal,
  StoriesModal,
  WishlistModal,
} from './components/SearchAndModals';

const CART_STORAGE_KEY = 'riwaq_cart_v1';
const WISHLIST_STORAGE_KEY = 'riwaq_wishlist_v1';
const ORDERS_STORAGE_KEY = 'riwaq_orders_v1';

type ActiveView = 'gallery' | 'list' | 'product';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const galleryRef = useRef<Gallery3DHandle | null>(null);

  const [entered, setEntered] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('gallery');
  const [focusedArtwork, setFocusedArtwork] = useState<ArtworkItem | null>(null);
  const [selectedArtwork, setSelectedArtwork] = useState<ArtworkItem | null>(null);
  const [lastViewedArtworkId, setLastViewedArtworkId] = useState<string>(ARTWORKS[0].id);
  const [flyerOriginRect, setFlyerOriginRect] = useState<ProjectedRect | null>(null);

  // Commerce state persisted in localStorage
  const [cart, setCart] = useState<CartItem[]>(() => loadJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadJson<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadJson<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );

  // Drawers & Modals
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [storiesOpen, setStoriesOpen] = useState(false);
  const [shippingInfoOpen, setShippingInfoOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Open Print Product Page
  const handleOpenProduct = useCallback(
    (artwork: ArtworkItem, originRect: ProjectedRect | null = null) => {
      setSelectedArtwork(artwork);
      setLastViewedArtworkId(artwork.id);
      setFlyerOriginRect(originRect);
      setActiveView('product');
    },
    []
  );

  // Mobile tap on auto-shown pill in 3D room
  useEffect(() => {
    const onOpenFocused = () => {
      if (focusedArtwork) {
        const rect = galleryRef.current?.getFocusedScreenRect() ?? null;
        handleOpenProduct(focusedArtwork, rect);
      }
    };
    window.addEventListener('riwaq:open-focused', onOpenFocused);
    return () => window.removeEventListener('riwaq:open-focused', onOpenFocused);
  }, [focusedArtwork, handleOpenProduct]);

  // Global keyboard shortcuts (Cmd/Ctrl+K search, Esc closes drawers/modals/pages)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        if (checkoutOpen) {
          setCheckoutOpen(false);
        } else if (searchOpen) {
          setSearchOpen(false);
        } else if (storiesOpen) {
          setStoriesOpen(false);
        } else if (shippingInfoOpen) {
          setShippingInfoOpen(false);
        } else if (wishlistOpen) {
          setWishlistOpen(false);
        } else if (ordersOpen) {
          setOrdersOpen(false);
        } else if (cartOpen) {
          setCartOpen(false);
        } else if (activeView !== 'gallery') {
          setActiveView('gallery');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeView,
    cartOpen,
    checkoutOpen,
    ordersOpen,
    searchOpen,
    shippingInfoOpen,
    storiesOpen,
    wishlistOpen,
  ]);

  const handleReturnToGallery = useCallback(
    (focusId?: string) => {
      const wasOverlay = activeView !== 'gallery';
      setActiveView('gallery');
      if (wasOverlay || focusId) {
        const targetId = focusId || lastViewedArtworkId;
        if (targetId) {
          window.setTimeout(() => {
            galleryRef.current?.focusArtworkById(targetId);
          }, 60);
        }
      }
    },
    [activeView, lastViewedArtworkId]
  );

  const handleAddToCart = useCallback(
    (params: {
      artwork: ArtworkItem;
      paperLabel: string;
      sizeLabel: string;
      sizeCode: string;
      signatureLabel: string;
      frameLabel: string;
      unitPriceEgp: number;
      quantity: number;
    }) => {
      const key = `${params.artwork.id}|${params.paperLabel}|${params.sizeCode}|${params.signatureLabel}|${params.frameLabel}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(20, i.quantity + params.quantity) }
              : i
          );
        }
        return [
          ...prev,
          {
            key,
            artworkId: params.artwork.id,
            title: params.artwork.title,
            artist: params.artwork.artist,
            image: params.artwork.image,
            layoutType: params.artwork.layoutType,
            secondaryImages: params.artwork.secondaryImages,
            paperLabel: params.paperLabel,
            sizeLabel: params.sizeLabel,
            sizeCode: params.sizeCode,
            signatureLabel: params.signatureLabel,
            frameLabel: params.frameLabel,
            unitPriceEgp: params.unitPriceEgp,
            quantity: params.quantity,
          },
        ];
      });
      setCartOpen(true);
    },
    []
  );

  const handleQuickAdd = useCallback(
    (artwork: ArtworkItem) => {
      handleAddToCart({
        artwork,
        paperLabel: PAPER_OPTIONS[0].label,
        sizeLabel: SIZE_OPTIONS[0].label,
        sizeCode: SIZE_OPTIONS[0].code,
        signatureLabel: SIGNATURE_OPTIONS[0].label,
        frameLabel: FRAME_OPTIONS[0].label,
        unitPriceEgp: artwork.basePriceEgp,
        quantity: 1,
      });
    },
    [handleAddToCart]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleToggleWishlist = useCallback((artworkId: string) => {
    setWishlist((prev) =>
      prev.includes(artworkId)
        ? prev.filter((id) => id !== artworkId)
        : [...prev, artworkId]
    );
  }, []);

  const handleOrderConfirmed = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isOverlayOpen =
    activeView !== 'gallery' ||
    cartOpen ||
    checkoutOpen ||
    searchOpen ||
    storiesOpen ||
    shippingInfoOpen ||
    wishlistOpen ||
    ordersOpen;

  return (
    <div className={`relative w-full h-full ${entered ? 'entered' : ''}`}>
      {/* 1. Top Fixed Navigation Bar */}
      <Navbar
        isSolid={activeView !== 'gallery'}
        activeView={activeView}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        ordersCount={orders.length}
        onGoGallery={() => handleReturnToGallery()}
        onGoList={() => setActiveView('list')}
        onOpenStories={() => setStoriesOpen(true)}
        onOpenShippingInfo={() => setShippingInfoOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* 2. First-Person 3D Curved Gallery Corridor (Three.js) */}
      <Gallery3D
        ref={galleryRef}
        isOverlayOpen={isOverlayOpen}
        onFocusChange={setFocusedArtwork}
        onOpenPrint={(art, rect) => handleOpenProduct(art, rect)}
        onReady={() => setEntered(true)}
      />

      {/* 3. Gallery HUD Overlay (.gui) — fades cleanly when Product Page or Shop List is open */}
      <div
        className="fixed inset-0 z-20 pointer-events-none transition-opacity duration-300"
        style={{
          opacity: activeView === 'gallery' ? 1 : 0,
          visibility: activeView === 'gallery' ? 'visible' : 'hidden',
        }}
      >
        {/* Navigation Arrows (Right side in RTL on desktop, bottom-right on mobile) */}
        <div
          className="pointer-events-auto absolute flex flex-row md:flex-col gap-2.5 right-4 bottom-6 md:right-[calc(27*var(--u))] md:top-[calc(262*var(--u))] md:bottom-auto"
          aria-label="التحرك داخل الممر"
        >
          <button
            type="button"
            onClick={() => galleryRef.current?.step(-1)}
            className="w-11 h-11 md:w-[max(44px,calc(50*var(--u)))] md:h-[max(44px,calc(50*var(--u)))] rounded-full border-[1.5px] border-[var(--ink)] flex items-center justify-center transition-colors duration-250 hover:bg-[var(--ink)] hover:text-[var(--wall)] bg-[var(--wall)]/40"
            aria-label="اللوحة السابقة"
            title="الخطوة السابقة"
          >
            <ArrowRight className="w-5 h-5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.step(1)}
            className="w-11 h-11 md:w-[max(44px,calc(50*var(--u)))] md:h-[max(44px,calc(50*var(--u)))] rounded-full border-[1.5px] border-[var(--ink)] flex items-center justify-center transition-colors duration-250 hover:bg-[var(--ink)] hover:text-[var(--wall)] bg-[var(--wall)]/40"
            aria-label="اللوحة التالية"
            title="الخطوة التالية"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={1.65} />
          </button>
        </div>

        {/* Focused Artwork Quick Info Card (appears smoothly when focused on a 3D painting) */}
        {focusedArtwork && (
          <div className="pointer-events-auto absolute left-4 md:left-[calc(29*var(--u))] top-[66px] md:top-[calc(80*var(--u))] max-w-[300px] p-4 border border-[var(--ink-35)] bg-[#FCEFE2]/92 shadow-md">
            <p className="text-[11px] text-[var(--ink-60)]">{focusedArtwork.categoryLabel}</p>
            <h2 className="font-ruqaa font-bold text-xl text-[var(--ink)] mt-0.5">
              {focusedArtwork.title}
            </h2>
            <p className="text-xs text-[var(--ink-60)] mt-1 line-clamp-2 leading-relaxed">
              {focusedArtwork.storyTitle}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-mono-meta text-sm font-bold tabular-nums">
                {formatEgp(focusedArtwork.basePriceEgp)}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const rect = galleryRef.current?.getFocusedScreenRect() ?? null;
                    handleOpenProduct(focusedArtwork, rect);
                  }}
                  className="px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--add-hover)]"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  افتح اللوحة والحكاية
                </button>
                <button
                  type="button"
                  onClick={() => galleryRef.current?.stepBack()}
                  className="px-2.5 py-1.5 text-xs border border-[var(--ink-35)] hover:bg-[var(--ink)]/5"
                >
                  تراجع
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hint Lines (Left side in RTL on desktop, top-right under nav on small screens) */}
        <div
          className="absolute right-4 left-4 top-[60px] md:right-auto md:top-auto md:left-[calc(27*var(--u))] md:bottom-[calc(225*var(--u))] text-right md:text-left leading-[1.65]"
          style={{ fontSize: 'max(11px, calc(12 * var(--u)))' }}
        >
          <div>
            <span className="mask-line">
              <span
                className="mask-line-inner font-medium text-[var(--ink)]"
                style={{ ['--d' as string]: '250ms' }}
              >
                {focusedArtwork
                  ? 'اضغط على اللوحة لفتح تفاصيلها وحكايتها'
                  : 'مرّر العجلة أو اسحب للتجول داخل الممر'}
              </span>
            </span>
          </div>
          <div>
            <span className="mask-line">
              <span
                className="mask-line-inner text-[var(--ink-60)]"
                style={{ ['--d' as string]: '310ms' }}
              >
                {focusedArtwork
                  ? 'اضغط Esc أو في أي مكان فارغ للتراجع'
                  : 'اضغط على أي لوحة للاقتراب منها واقتنائها'}
              </span>
            </span>
          </div>
        </div>

        {/* GALLERY / LIST Segmented Toggle (Bottom-left on desktop & mobile) */}
        <div
          className="pointer-events-auto absolute left-4 bottom-7 md:left-[calc(29*var(--u))] md:bottom-[calc(168*var(--u))] flex items-center rounded-full border p-[3px] gap-[3px] bg-[var(--wall)]/70"
          style={{ borderColor: 'var(--ink-35)' }}
          role="group"
          aria-label="التبديل بين المعرض ثلاثي الأبعاد والمتجر"
        >
          <button
            type="button"
            onClick={() => handleReturnToGallery()}
            className="rounded-full px-3.5 min-h-[26px] text-xs font-semibold transition-colors whitespace-nowrap"
            style={{
              backgroundColor: activeView === 'gallery' ? 'var(--toggle)' : 'transparent',
              color: activeView === 'gallery' ? 'var(--pill-ink)' : 'var(--ink)',
            }}
          >
            المعرض
          </button>
          <button
            type="button"
            onClick={() => setActiveView('list')}
            className="rounded-full px-3.5 min-h-[26px] text-xs font-semibold transition-colors whitespace-nowrap"
            style={{
              backgroundColor: activeView === 'list' ? 'var(--toggle)' : 'transparent',
              color: activeView === 'list' ? 'var(--pill-ink)' : 'var(--ink)',
            }}
          >
            المتجر ({ARTWORKS.length})
          </button>
        </div>

        {/* Bottom Hero Caption Block in authentic Ruqaa Calligraphy */}
        <div
          className="pointer-events-auto absolute right-4 bottom-[86px] md:right-[calc(28*var(--u))] md:bottom-[calc(28*var(--u))] max-w-[92vw]"
        >
          <div className="mb-1.5 md:mb-2">
            <span className="mask-line">
              <span
                className="mask-line-inner text-xs sm:text-sm font-medium tracking-wide text-[var(--ink)]"
                style={{ ['--d' as string]: '370ms' }}
              >
                أنت تتجول بين روائع التاريخ والآثار وأساطير الكرة
              </span>
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end gap-3 md:gap-7">
            <h1
              className="font-ruqaa font-bold leading-[1.02] text-[var(--ink)] select-none"
              style={{
                fontSize: 'clamp(48px, min(11.5vw, calc(128 * var(--u))), 132px)',
              }}
            >
              <span className="mask-line">
                <span className="mask-line-inner" style={{ ['--d' as string]: '430ms' }}>
                  ممر الحكايات
                </span>
              </span>
            </h1>

            <div className="md:mb-3.5">
              <span className="mask-line">
                <button
                  type="button"
                  onClick={() => setActiveView('list')}
                  className="mask-line-inner inline-flex items-center gap-1.5 min-h-[28px] text-xs sm:text-sm font-semibold border-b-[1.5px] border-[var(--ink)] pb-0.5 hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors whitespace-nowrap"
                  style={{ ['--d' as string]: '490ms' }}
                >
                  <span>تصفح كل اللوحات والأسعار بالمصري</span>
                  <span aria-hidden="true">←</span>
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Print Product Page (with Flyer animation, Ruqaa story, options, & Room preview) */}
      {activeView === 'product' && selectedArtwork && (
        <ProductPage
          artwork={selectedArtwork}
          originRect={flyerOriginRect}
          isWishlisted={wishlist.includes(selectedArtwork.id)}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onSelectArtwork={(art, rect) => handleOpenProduct(art, rect)}
          onCloseToGallery={() => handleReturnToGallery(selectedArtwork.id)}
          onOpenShopList={() => setActiveView('list')}
        />
      )}

      {/* 5. Full Storefront / List View (12 Artworks & Editions) */}
      {activeView === 'list' && (
        <ShopListView
          wishlistIds={wishlist}
          onToggleWishlist={handleToggleWishlist}
          onSelectArtwork={(art, rect) => handleOpenProduct(art, rect)}
          onQuickAdd={handleQuickAdd}
          onReturnToGallery={() => handleReturnToGallery()}
        />
      )}

      {/* 6. Slide-in Bag Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onExploreShop={() => setActiveView('list')}
      />

      {/* 7. Egyptian Local Payment Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        items={cart}
        onClose={() => setCheckoutOpen(false)}
        onOrderConfirmed={handleOrderConfirmed}
      />

      {/* 8. Search, Stories, Shipping/Payment Info, Wishlist, & Orders Modals */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectArtwork={(art) => handleOpenProduct(art, null)}
      />

      <StoriesModal
        isOpen={storiesOpen}
        onClose={() => setStoriesOpen(false)}
        onSelectArtwork={(art) => handleOpenProduct(art, null)}
        onFocusIn3D={(artId) => handleReturnToGallery(artId)}
      />

      <PaymentShippingModal
        isOpen={shippingInfoOpen}
        onClose={() => setShippingInfoOpen(false)}
      />

      <WishlistModal
        isOpen={wishlistOpen}
        wishlistIds={wishlist}
        onClose={() => setWishlistOpen(false)}
        onToggleWishlist={handleToggleWishlist}
        onSelectArtwork={(art) => handleOpenProduct(art, null)}
        onQuickAdd={handleQuickAdd}
      />

      <OrdersModal
        isOpen={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
      />
    </div>
  );
}
