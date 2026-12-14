import React, { useMemo, useState } from 'react';
import {
  Banknote,
  BookOpen,
  Building2,
  CreditCard,
  Heart,
  PackageCheck,
  Search,
  ShoppingBag,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import {
  ARTWORKS,
  ArtworkItem,
  FREE_SHIPPING_THRESHOLD_EGP,
  GALLERY_ARTWORKS,
  GOVERNORATES,
  OrderRecord,
  formatEgp,
} from '../data/artworks';
import { ArtworkVisual } from './ArtworkVisual';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectArtwork: (artwork: ArtworkItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectArtwork,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ARTWORKS.slice(0, 6);
    return ARTWORKS.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.artist.toLowerCase().includes(q) ||
        a.categoryLabel.toLowerCase().includes(q) ||
        a.storyTitle.toLowerCase().includes(q) ||
        a.shortDesc.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#2E120D]/55"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[660px] border border-[var(--ink-35)] shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--page)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="البحث في اللوحات والحكايات"
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--ink-15)]">
          <Search className="w-5 h-5 text-[var(--ink-60)] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن الأهرامات، محمد صلاح، مارادونا، أم كلثوم، كانفاس…"
            className="flex-1 bg-transparent text-sm sm:text-base focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--ink)]/10"
            aria-label="إغلاق البحث"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto warm-scroll divide-y divide-[var(--ink-15)]">
          {results.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--ink-60)]">
              لم نعثر على لوحات مطابقة لـ «{query}». جرّب البحث باسم أثر أو لاعب أو شخصية.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectArtwork(item);
                  onClose();
                }}
                className="w-full px-5 py-3.5 flex items-center gap-4 text-right hover:bg-[var(--band)] transition-colors"
              >
                <div className="w-12 h-16 shrink-0 overflow-hidden bg-[var(--mat)] border border-[var(--ink-15)]">
                  <ArtworkVisual artwork={item} compact />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-ruqaa font-bold text-lg text-[var(--ink)]">{item.title}</h4>
                  <p className="text-xs text-[var(--ink-60)] truncate">
                    {item.categoryLabel} · {item.storyTitle}
                  </p>
                </div>
                <span className="font-mono-meta text-sm font-semibold shrink-0 tabular-nums">
                  {formatEgp(item.basePriceEgp)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface StoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectArtwork: (artwork: ArtworkItem) => void;
  onFocusIn3D: (artworkId: string) => void;
}

export const StoriesModal: React.FC<StoriesModalProps> = ({
  isOpen,
  onClose,
  onSelectArtwork,
  onFocusIn3D,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E120D]/60"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[920px] max-h-[88vh] overflow-y-auto warm-scroll border border-[var(--ink-35)] shadow-2xl"
        style={{ backgroundColor: 'var(--page)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="دفتر حكايات الرواق"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-[var(--ink-15)] bg-[var(--page)]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="font-ruqaa font-bold text-2xl sm:text-3xl">
              دفتر حكايات المعرض
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--ink)]/10"
            aria-label="إغلاق دفتر الحكايات"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {GALLERY_ARTWORKS.map((art, index) => (
            <article
              key={art.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-8 border-b border-[var(--ink-15)] last:border-b-0 items-center"
            >
              <div className="md:col-span-4 max-w-[230px] mx-auto md:mx-0 w-full aspect-[3/4] card-mat">
                <ArtworkVisual artwork={art} />
              </div>
              <div className="md:col-span-8">
                <div className="text-xs text-[var(--ink-60)] flex items-center gap-2">
                  <span className="font-mono-meta">٠{index + 1}</span>
                  <span>·</span>
                  <span>{art.categoryLabel}</span>
                  <span>·</span>
                  <span>{art.historicalLocationOrEra}</span>
                </div>
                <h3 className="mt-1 font-ruqaa font-bold text-2xl sm:text-3xl text-[var(--ink)]">
                  {art.title}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[var(--accent)]">{art.storyTitle}</p>
                <p className="mt-2.5 text-sm leading-7 text-[var(--ink)]/85">
                  {art.storyParagraphs[0]}
                </p>
                <p className="mt-2 font-ruqaa text-base text-[var(--ink-60)]">{art.storyQuote}</p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectArtwork(art);
                    }}
                    className="px-4 py-2 text-xs sm:text-sm font-medium"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    اقتنِ اللوحة ({formatEgp(art.basePriceEgp)})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onFocusIn3D(art.id);
                    }}
                    className="px-4 py-2 text-xs sm:text-sm border border-[var(--ink-35)] hover:bg-[var(--ink)] hover:text-[var(--wall)] transition-colors"
                  >
                    شاهدها على جدار المعرض ثلاثي الأبعاد
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentShippingModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E120D]/60"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[760px] max-h-[88vh] overflow-y-auto warm-scroll border border-[var(--ink-35)] shadow-2xl"
        style={{ backgroundColor: 'var(--page)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="خيارات الدفع والشحن في مصر"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--ink-15)]">
          <h2 className="font-ruqaa font-bold text-2xl sm:text-3xl">
            خيارات الدفع والشحن داخل مصر
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--ink)]/10"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h3 className="font-ruqaa font-bold text-xl mb-3">وسائل الدفع المحلية (ج.م)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
              <div className="p-4 border border-[var(--ink-15)] bg-[var(--band)]">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <Smartphone className="w-4 h-4 text-[var(--accent)]" />
                  <span>المحافظ الإلكترونية</span>
                </div>
                <p className="text-xs text-[var(--ink-60)] leading-relaxed">
                  فودافون كاش، أورنج كاش، اتصالات كاش، وWE Pay بتأكيد لحظي بدون رسوم.
                </p>
              </div>
              <div className="p-4 border border-[var(--ink-15)] bg-[var(--band)]">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <Building2 className="w-4 h-4 text-[var(--accent)]" />
                  <span>إنستا باي (InstaPay)</span>
                </div>
                <p className="text-xs text-[var(--ink-60)] leading-relaxed">
                  تحويل فوري من أي حساب بنكي مصري على عنواننا الرسمي بدون مصاريف إضافية.
                </p>
              </div>
              <div className="p-4 border border-[var(--ink-15)] bg-[var(--band)]">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <CreditCard className="w-4 h-4 text-[var(--accent)]" />
                  <span>ميزة وفيزا وماستركارد + تقسيط</span>
                </div>
                <p className="text-xs text-[var(--ink-60)] leading-relaxed">
                  دفع إلكتروني مشفّر أو تقسيط مريح حتى ١٢ شهراً بدون فوائد عبر فاليو وسهولة.
                </p>
              </div>
              <div className="p-4 border border-[var(--ink-15)] bg-[var(--band)]">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <Banknote className="w-4 h-4 text-[var(--accent)]" />
                  <span>الدفع عند الاستلام</span>
                </div>
                <p className="text-xs text-[var(--ink-60)] leading-relaxed">
                  متاح في جميع المحافظات مع إمكانية معاينة التغليف قبل التسليم.
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-ruqaa font-bold text-xl flex items-center gap-2">
                <Truck className="w-5 h-5 text-[var(--accent)]" />
                <span>أسعار ومواعيد الشحن</span>
              </h3>
              <span className="text-xs font-semibold text-[var(--accent)]">
                مجاني للطلبات فوق {formatEgp(FREE_SHIPPING_THRESHOLD_EGP)}
              </span>
            </div>
            <div className="border border-[var(--ink-15)] divide-y divide-[var(--ink-15)] text-xs sm:text-sm">
              {GOVERNORATES.map((g) => (
                <div key={g.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-medium">{g.name}</span>
                  <div className="flex items-center gap-4 text-[var(--ink-60)]">
                    <span>{g.deliveryDays}</span>
                    <span className="font-mono-meta font-semibold text-[var(--ink)] tabular-nums">
                      {formatEgp(g.shippingEgp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface WishlistModalProps {
  isOpen: boolean;
  wishlistIds: string[];
  onClose: () => void;
  onToggleWishlist: (id: string) => void;
  onSelectArtwork: (artwork: ArtworkItem) => void;
  onQuickAdd: (artwork: ArtworkItem) => void;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  wishlistIds,
  onClose,
  onToggleWishlist,
  onSelectArtwork,
  onQuickAdd,
}) => {
  if (!isOpen) return null;
  const savedItems = ARTWORKS.filter((a) => wishlistIds.includes(a.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E120D]/55"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[600px] max-h-[85vh] overflow-y-auto warm-scroll border border-[var(--ink-35)] shadow-2xl"
        style={{ backgroundColor: 'var(--page)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="اللوحات المفضلة"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--ink-15)]">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="font-ruqaa font-bold text-2xl">اللوحات المحفوظة ({savedItems.length})</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--ink)]/10"
            aria-label="إغلاق المفضلة"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {savedItems.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--ink-60)]">
              لم تحفظ أي لوحات بعد. اضغط على أيقونة القلب على أي لوحة لحفظها هنا.
            </p>
          ) : (
            <div className="space-y-4">
              {savedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 pb-4 border-b border-[var(--ink-15)] last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectArtwork(item);
                    }}
                    className="w-16 h-20 shrink-0 overflow-hidden bg-[var(--mat)] border border-[var(--ink-15)]"
                  >
                    <ArtworkVisual artwork={item} compact />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectArtwork(item);
                      }}
                      className="font-ruqaa font-bold text-lg text-right hover:text-[var(--accent)]"
                    >
                      {item.title}
                    </button>
                    <p className="text-xs text-[var(--ink-60)]">{item.artist}</p>
                    <p className="mt-1 font-mono-meta text-xs font-semibold">
                      {formatEgp(item.basePriceEgp)}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onQuickAdd(item);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>أضف للسلة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(item.id)}
                      className="text-[11px] text-[var(--ink-60)] hover:text-[var(--accent)]"
                    >
                      إزالة
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface OrdersModalProps {
  isOpen: boolean;
  orders: OrderRecord[];
  onClose: () => void;
}

export const OrdersModal: React.FC<OrdersModalProps> = ({ isOpen, orders, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E120D]/55"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[640px] max-h-[85vh] overflow-y-auto warm-scroll border border-[var(--ink-35)] shadow-2xl"
        style={{ backgroundColor: 'var(--page)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="سجل الطلبات السابقة"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--ink-15)]">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="font-ruqaa font-bold text-2xl">طلباتي السابقة ({orders.length})</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--ink)]/10"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {orders.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--ink-60)]">
              لا توجد طلبات مكتملة بعد. ستظهر هنا جميع إيصالات طلباتك وتفاصيل تتبع الشحن.
            </p>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord.orderNumber}
                  className="p-4 border border-[var(--ink-15)] bg-[var(--band)] space-y-2 text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--ink-15)]">
                    <span className="font-mono-meta font-semibold">
                      طلب #{ord.orderNumber} · {ord.createdAt}
                    </span>
                    <span className="font-semibold text-[#2E6F40]">مؤكد — قيد التجهيز</span>
                  </div>
                  <p className="text-xs text-[var(--ink-60)]">
                    {ord.governorate} · {ord.paymentMethodLabel} · التوصيل خلال {ord.deliveryEstimate}
                  </p>
                  <div className="pt-1 flex items-center justify-between font-semibold">
                    <span>{ord.items.reduce((s, i) => s + i.quantity, 0)} قطعة</span>
                    <span className="font-mono-meta tabular-nums">{formatEgp(ord.totalEgp)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
