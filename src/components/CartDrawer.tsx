import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import {
  ARTWORKS,
  CartItem,
  FREE_SHIPPING_THRESHOLD_EGP,
  formatEgp,
} from '../data/artworks';
import { ArtworkVisual } from './ArtworkVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedToCheckout: () => void;
  onExploreShop: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
  onExploreShop,
}) => {
  const subtotal = items.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_EGP - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD_EGP) * 100);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-35 bg-[#2E120D]/35 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in Drawer (slides from left in RTL right under the bag button) */}
      <aside
        className="fixed top-0 bottom-0 left-0 z-40 w-[min(90vw,410px)] flex flex-col shadow-2xl"
        style={{
          backgroundColor: 'var(--drawer)',
          transform: isOpen ? 'translateX(0)' : 'translateX(-102%)',
          transition: 'transform 450ms cubic-bezier(0.1, 0.85, 0.2, 1)',
        }}
        aria-label="حقيبة التسوق"
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-[var(--ink-15)]">
          <div className="flex items-center gap-2.5">
            <h2 className="font-ruqaa font-bold text-3xl text-[var(--ink)]">حقيبتك</h2>
            {items.length > 0 && (
              <span className="font-mono-meta text-xs text-[var(--ink-60)]">
                ({items.reduce((s, i) => s + i.quantity, 0)} قطعة)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--ink)]/10 transition-colors"
            aria-label="إغلاق الحقيبة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress indicator */}
        {items.length > 0 && (
          <div className="px-6 py-3 border-b border-[var(--ink-15)] bg-[#F5D3C2]/60">
            <div className="flex items-center gap-2 text-xs text-[var(--ink)]">
              <Truck className="w-4 h-4 shrink-0 text-[var(--accent)]" />
              {remainingForFreeShipping === 0 ? (
                <span className="font-semibold">
                  مبروك! حصلت على شحن مجاني لجميع محافظات مصر
                </span>
              ) : (
                <span>
                  أضف منتجات بقيمة{' '}
                  <strong className="tabular-nums">{formatEgp(remainingForFreeShipping)}</strong>{' '}
                  للحصول على شحن مجاني
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full bg-[var(--ink-15)] overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${freeShippingProgress}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>
          </div>
        )}

        {/* Items list or empty state */}
        <div className="flex-1 overflow-y-auto warm-scroll px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-14 h-14 rounded-full border border-[var(--ink-35)] flex items-center justify-center mb-4 text-[var(--ink-60)]">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <p className="font-ruqaa text-2xl text-[var(--ink)]">حقيبتك فارغة حالياً</p>
              <p className="mt-2 text-xs text-[var(--ink-60)] max-w-[240px] leading-relaxed">
                تجول داخل المعرض ثلاثي الأبعاد أو تصفح المتجر لاختيار لوحاتك المفضلة
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExploreShop();
                }}
                className="mt-6 px-5 py-2.5 text-sm font-medium border border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--wall)] transition-colors"
              >
                تصفح كل اللوحات والمنتجات
              </button>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => {
                const art = ARTWORKS.find((a) => a.id === item.artworkId);
                return (
                  <li
                    key={item.key}
                    className="bag-item-animate flex gap-3.5 pb-5 border-b border-[var(--ink-15)] last:border-b-0"
                  >
                    <div className="w-[68px] h-[90px] shrink-0 overflow-hidden bg-[var(--mat)] border border-[var(--ink-15)]">
                      {art ? (
                        <ArtworkVisual artwork={art} compact />
                      ) : (
                        <img
                          src={item.image}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-ruqaa font-bold text-base leading-snug text-[var(--ink)]">
                            {item.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            className="p-1 text-[var(--ink-60)] hover:text-[var(--accent)] transition-colors shrink-0"
                            aria-label={`حذف ${item.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-[11px] text-[var(--ink-60)] mt-0.5">{item.artist}</p>
                        <p className="text-[11px] text-[var(--ink-60)] mt-1 leading-relaxed">
                          {item.sizeCode} · {item.frameLabel}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        {/* Quantity stepper */}
                        <div className="flex items-center border border-[var(--ink-35)] h-7">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[var(--ink)]/5"
                            aria-label="تقليل الكمية"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center font-mono-meta text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[var(--ink)]/5"
                            aria-label="زيادة الكمية"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-mono-meta text-sm font-semibold tabular-nums">
                          {formatEgp(item.unitPriceEgp * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Subtotal & Checkout CTA */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[var(--ink-35)] bg-[#F5D3C2]/45">
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="text-[var(--ink-60)]">المجموع الفرعي</span>
              <span className="font-mono-meta text-lg font-bold tabular-nums text-[var(--ink)]">
                {formatEgp(subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[var(--ink-60)] mb-4">
              يُحسب الشحن وتختار طريقة الدفع (فودافون كاش / إنستا باي / كاش / بطاقة / تقسيط) في الخطوة التالية.
            </p>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full h-[50px] flex items-center justify-center gap-2 font-ruqaa text-xl tracking-wide transition-colors hover:bg-[var(--add-hover)]"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <span>إتمام الطلب والدفع</span>
              <span aria-hidden="true">←</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
