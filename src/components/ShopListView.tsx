import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Heart, ShoppingBag } from 'lucide-react';
import {
  ARTWORKS,
  ArtworkCategory,
  ArtworkItem,
  FRAME_OPTIONS,
  PAPER_OPTIONS,
  SIGNATURE_OPTIONS,
  SIZE_OPTIONS,
  formatEgp,
} from '../data/artworks';
import { ArtworkVisual } from './ArtworkVisual';
import { ProjectedRect } from './Gallery3D';

interface ShopListViewProps {
  wishlistIds: string[];
  onToggleWishlist: (artworkId: string) => void;
  onSelectArtwork: (artwork: ArtworkItem, cardRect: ProjectedRect | null) => void;
  onQuickAdd: (artwork: ArtworkItem) => void;
  onReturnToGallery: () => void;
}

type CategoryFilter = 'all' | ArtworkCategory;
type SortMode = 'featured' | 'price-asc' | 'price-desc';

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'كل اللوحات والمنتجات' },
  { id: 'places', label: 'أماكن أثرية وتاريخية' },
  { id: 'football', label: 'أساطير كرة القدم' },
  { id: 'figures', label: 'شخصيات وحكايات' },
  { id: 'editions', label: 'مجموعات وكانفاس فاخر' },
];

export const ShopListView: React.FC<ShopListViewProps> = ({
  wishlistIds,
  onToggleWishlist,
  onSelectArtwork,
  onQuickAdd,
  onReturnToGallery,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  const filteredArtworks = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? [...ARTWORKS]
        : ARTWORKS.filter((item) => item.category === activeCategory);

    if (sortMode === 'price-asc') {
      base.sort((a, b) => a.basePriceEgp - b.basePriceEgp);
    } else if (sortMode === 'price-desc') {
      base.sort((a, b) => b.basePriceEgp - a.basePriceEgp);
    }
    return base;
  }, [activeCategory, sortMode]);

  return (
    <section
      id="list"
      className="fixed inset-0 z-14 overflow-y-auto warm-scroll transition-opacity duration-300"
      style={{ backgroundColor: 'var(--page)' }}
      aria-label="متجر اللوحات والمنتجات"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10 pt-[84px] md:pt-[108px] pb-24">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--ink-15)]">
          <div>
            <p className="text-xs text-[var(--ink-60)] mb-1.5">
              شحن لجميع محافظات مصر · فودافون كاش · إنستا باي · الدفع عند الاستلام
            </p>
            <h1 className="font-ruqaa font-bold text-3xl sm:text-5xl text-[var(--ink)]">
              ممر الحكايات — كل اللوحات والمنتجات
            </h1>
          </div>

          <button
            type="button"
            onClick={onReturnToGallery}
            className="self-start md:self-auto px-4 py-2 text-xs sm:text-sm border border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--wall)] transition-colors whitespace-nowrap"
          >
            العودة للتجول في المعرض ثلاثي الأبعاد
          </button>
        </div>

        {/* Category Filter Tabs & Sort Bar */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className="px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0 border transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--toggle)' : 'transparent',
                    color: active ? 'var(--pill-ink)' : 'var(--ink)',
                    borderColor: active ? 'var(--toggle)' : 'var(--ink-35)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm shrink-0">
            <ArrowUpDown className="w-4 h-4 text-[var(--ink-60)]" />
            <label htmlFor="shop-sort" className="text-[var(--ink-60)]">
              ترتيب:
            </label>
            <select
              id="shop-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="bg-transparent border border-[var(--ink-35)] px-3 py-1.5 text-xs sm:text-sm focus:outline-none"
            >
              <option value="featured">الأكثر تميزاً</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>

        {/* 12-Product Responsive Grid */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 md:gap-x-9 md:gap-y-14">
          {filteredArtworks.map((item) => {
            const wished = wishlistIds.includes(item.id);
            return (
              <article key={item.id} className="group flex flex-col">
                <div className="relative">
                  <button
                    type="button"
                    onClick={(e) => {
                      const box = e.currentTarget.getBoundingClientRect();
                      onSelectArtwork(item, {
                        left: box.left,
                        top: box.top,
                        width: box.width,
                        height: box.height,
                      });
                    }}
                    className="block w-full aspect-[3/4] card-mat transition-transform duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:-translate-y-1.5 text-right"
                    aria-label={`فتح لوحة ${item.title}`}
                  >
                    <ArtworkVisual artwork={item} compact />
                  </button>

                  {/* Wishlist button */}
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(item.id)}
                    className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-sm"
                    style={{
                      backgroundColor: 'rgba(253, 243, 232, 0.92)',
                      color: wished ? 'var(--accent)' : 'var(--ink)',
                    }}
                    aria-label={wished ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                  >
                    <Heart className="w-4 h-4" fill={wished ? 'var(--accent)' : 'none'} />
                  </button>
                </div>

                {/* Clean unboxed editorial metadata */}
                <div className="mt-4 flex-1 flex flex-col">
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-60)]">
                    <span>{item.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.editionBadge}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      const frame = e.currentTarget
                        .closest('article')
                        ?.querySelector('.card-mat')
                        ?.getBoundingClientRect();
                      onSelectArtwork(
                        item,
                        frame
                          ? {
                              left: frame.left,
                              top: frame.top,
                              width: frame.width,
                              height: frame.height,
                            }
                          : null
                      );
                    }}
                    className="mt-1 text-right font-ruqaa font-bold text-lg sm:text-xl leading-snug text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
                  >
                    {item.title}
                  </button>

                  <p className="mt-0.5 text-xs text-[var(--ink-60)]">{item.artist}</p>

                  <div className="mt-3 pt-2.5 border-t border-[var(--ink-15)] flex items-center justify-between gap-2">
                    <span className="font-mono-meta text-sm font-semibold tabular-nums text-[var(--ink)]">
                      {formatEgp(item.basePriceEgp)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onQuickAdd(item)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--ink-35)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors whitespace-nowrap"
                      title={`إضافة سريعة (${PAPER_OPTIONS[0].label} - ${SIZE_OPTIONS[0].code} - ${SIGNATURE_OPTIONS[0].label} - ${FRAME_OPTIONS[0].label})`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>أضف للسلة</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
