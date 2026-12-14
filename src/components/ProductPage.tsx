import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Box,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  ARTWORKS,
  ArtworkItem,
  FRAME_OPTIONS,
  FREE_SHIPPING_THRESHOLD_EGP,
  PAPER_OPTIONS,
  SIGNATURE_OPTIONS,
  SIZE_OPTIONS,
  calculateUnitPrice,
  formatEgp,
} from '../data/artworks';
import { ArtworkVisual } from './ArtworkVisual';
import { ProjectedRect } from './Gallery3D';

interface ProductPageProps {
  artwork: ArtworkItem;
  originRect: ProjectedRect | null;
  isWishlisted: boolean;
  onToggleWishlist: (artworkId: string) => void;
  onAddToCart: (params: {
    artwork: ArtworkItem;
    paperLabel: string;
    sizeLabel: string;
    sizeCode: string;
    signatureLabel: string;
    frameLabel: string;
    unitPriceEgp: number;
    quantity: number;
  }) => void;
  onSelectArtwork: (artwork: ArtworkItem, cardRect: ProjectedRect | null) => void;
  onCloseToGallery: () => void;
  onOpenShopList: () => void;
}

const ACCORDION_ITEMS = [
  {
    id: 'paper',
    title: 'جودة الورق والمقاسات الأرشيفية',
    body: 'ورق فني مطفي ٢٠٠ جم ناعم يحافظ على تشبع الألوان الكلاسيكية. الورق القطني المتحفي ٣١٠ جم مصنوع من القطن الخالص بملمس غني ومقاوم للاصفرار لأكثر من ٨٠ عاماً. أما الورق الطبيعي المُعاد تدويره فيمنح اللوحة دفئاً تراثياً فريداً.',
  },
  {
    id: 'shipping',
    title: 'الشحن والتوصيل لجميع محافظات مصر',
    body: 'تُطبع اللوحات عند الطلب بعناية فائقة وتُشحن ملفوفة داخل أسطوانة مقوّاة خلال ٢–٤ أيام عمل للقاهرة والجيزة والإسكندرية، و٤–٦ أيام لباقي المحافظات. اللوحات المؤطرة والكانفاس تُشحن مسطحة بتغليف محمي بالكامل. الشحن مجاني للطلبات فوق ١,٥٠٠ ج.م.',
  },
  {
    id: 'payment',
    title: 'خيارات الدفع المحلية المتاحة',
    body: 'ندعم الدفع الآمن بالجنيه المصري عبر فودافون كاش والمحافظ الإلكترونية (أورنج، اتصالات، WE Pay)، إنستا باي InstaPay بدون رسوم إضافية، بطاقات ميزة وفيزا وماستركارد، الدفع نقداً عند الاستلام، بالإضافة لخيار التقسيط بدون فوائد عبر فاليو وسهولة.',
  },
  {
    id: 'returns',
    title: 'سياسة الاستبدال والاسترجاع',
    body: 'يمكنك استرجاع أو استبدال اللوحات غير المؤطرة خلال ١٤ يوماً من تاريخ الاستلام في عبوتها الأصلية. في حال وصول أي لوحة بتلف أثناء الشحن نعيد طباعتها وشحنها لك مجاناً خلال ٤٨ ساعة.',
  },
];

export const ProductPage: React.FC<ProductPageProps> = ({
  artwork,
  originRect,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onSelectArtwork,
  onCloseToGallery,
  onOpenShopList,
}) => {
  const scrollContainerRef = useRef<HTMLElement | null>(null);
  const imageTargetRef = useRef<HTMLDivElement | null>(null);

  const [paperIdx, setPaperIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [signatureIdx, setSignatureIdx] = useState(0);
  const [frameIdx, setFrameIdx] = useState(artwork.layoutType === 'canvas' ? 1 : 0);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>('paper');
  const [showRoomModal, setShowRoomModal] = useState(false);

  // Ringside flyer & staggered details reveal states
  const [imageRevealed, setImageRevealed] = useState(!originRect);
  const [detailsRevealed, setDetailsRevealed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Reset selections when switching artworks
  useEffect(() => {
    setPaperIdx(0);
    setSizeIdx(0);
    setSignatureIdx(0);
    setFrameIdx(artwork.layoutType === 'canvas' ? 1 : 0);
    setQuantity(1);
    setShowRoomModal(false);
    setJustAdded(false);

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setImageRevealed(true);
      setDetailsRevealed(true);
      return;
    }

    setDetailsRevealed(false);

    // Flyer animation from 3D print or collection card into the left artwork slot (300ms)
    let flyerEl: HTMLDivElement | null = null;
    if (originRect && imageTargetRef.current) {
      setImageRevealed(false);
      const targetRect = imageTargetRef.current.getBoundingClientRect();
      flyerEl = document.createElement('div');
      flyerEl.style.position = 'fixed';
      flyerEl.style.left = `${originRect.left}px`;
      flyerEl.style.top = `${originRect.top}px`;
      flyerEl.style.width = `${originRect.width}px`;
      flyerEl.style.height = `${originRect.height}px`;
      flyerEl.style.zIndex = '60';
      flyerEl.style.pointerEvents = 'none';
      flyerEl.style.transformOrigin = 'top left';
      flyerEl.style.overflow = 'hidden';
      flyerEl.style.boxShadow = '0 10px 30px rgba(46,18,13,0.18)';

      const img = document.createElement('img');
      img.src = artwork.image;
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      flyerEl.appendChild(img);
      document.body.appendChild(flyerEl);

      const dx = targetRect.left - originRect.left;
      const dy = targetRect.top - originRect.top;
      const sx = targetRect.width / Math.max(1, originRect.width);
      const sy = targetRect.height / Math.max(1, originRect.height);

      const anim = flyerEl.animate(
        [
          { transform: 'translate(0px, 0px) scale(1, 1)' },
          { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
        ],
        {
          duration: 300,
          easing: 'cubic-bezier(0.25, 0.75, 0.25, 1)',
          fill: 'forwards',
        }
      );

      anim.onfinish = () => {
        setImageRevealed(true);
        flyerEl?.remove();
        flyerEl = null;
      };
    } else {
      setImageRevealed(true);
    }

    // Staggered details reveal matching Ringside rhythm (~450ms smooth UX feel, crisp & snappy)
    const detailTimer = window.setTimeout(() => {
      setDetailsRevealed(true);
    }, originRect ? 380 : 120);

    return () => {
      window.clearTimeout(detailTimer);
      flyerEl?.remove();
    };
  }, [artwork.id, artwork.image, artwork.layoutType, originRect]);

  const selectedPaper = PAPER_OPTIONS[paperIdx];
  const selectedSize = SIZE_OPTIONS[sizeIdx];
  const selectedSignature = SIGNATURE_OPTIONS[signatureIdx];
  const selectedFrame = FRAME_OPTIONS[frameIdx];

  const unitPrice = calculateUnitPrice(
    artwork,
    selectedPaper,
    selectedSize,
    selectedSignature,
    selectedFrame
  );
  const totalPrice = unitPrice * quantity;

  // Collection band: current artwork + next 3 distinct items
  const currentIdx = ARTWORKS.findIndex((a) => a.id === artwork.id);
  const relatedArtworks: ArtworkItem[] = [];
  for (let offset = 1; offset <= 4; offset++) {
    relatedArtworks.push(ARTWORKS[(currentIdx + offset) % ARTWORKS.length]);
  }

  const handleAdd = () => {
    onAddToCart({
      artwork,
      paperLabel: selectedPaper.label,
      sizeLabel: selectedSize.label,
      sizeCode: selectedSize.code,
      signatureLabel: selectedSignature.label,
      frameLabel: selectedFrame.label,
      unitPriceEgp: unitPrice,
      quantity,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section
      ref={scrollContainerRef}
      id="page"
      className="fixed inset-0 z-15 overflow-y-auto warm-scroll transition-opacity duration-300"
      style={{ backgroundColor: 'var(--page)' }}
      aria-label={`تفاصيل لوحة ${artwork.title}`}
    >
      {/* Top breadcrumb / back bar */}
      <div className="max-w-[1280px] mx-auto px-5 md:px-12 pt-[76px] md:pt-[92px]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[var(--ink-15)] text-xs sm:text-sm text-[var(--ink-60)]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCloseToGallery}
              className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:opacity-75 transition-opacity font-medium"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة للمعرض ثلاثي الأبعاد</span>
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={onOpenShopList}
              className="hover:text-[var(--ink)] transition-colors"
            >
              {artwork.categoryLabel}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--ink)] truncate max-w-[200px] sm:max-w-none">
              {artwork.title}
            </span>
          </div>
          <span className="font-mono-meta text-xs text-[var(--ink-60)]">
            {artwork.historicalLocationOrEra}
          </span>
        </div>

        {/* Main 2-column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 py-8 lg:py-12 items-start">
          {/* Sticky Artwork Showcase Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-[96px] flex flex-col items-center">
            <div
              ref={imageTargetRef}
              className="w-full max-w-[400px] aspect-[3/4.05] print-mat transition-opacity duration-200"
              style={{ opacity: imageRevealed ? 1 : 0 }}
            >
              <ArtworkVisual artwork={artwork} frame={selectedFrame} />
            </div>

            {/* Meta Action Row under artwork */}
            <div
              className="w-full max-w-[400px] mt-7 flex items-center justify-between text-xs sm:text-[13px] transition-opacity duration-200"
              style={{ opacity: detailsRevealed ? 1 : 0 }}
            >
              <span className="font-mono-meta text-[var(--ink-60)]">
                ١/١ · {artwork.editionBadge}
              </span>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(true)}
                  className="inline-flex items-center gap-1.5 hover:opacity-70 transition-opacity font-medium min-h-[28px]"
                >
                  <Box className="w-4 h-4" strokeWidth={1.6} />
                  <span>معاينة على الحائط</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(artwork.id)}
                  className="inline-flex items-center gap-1 hover:opacity-70 transition-opacity min-h-[28px]"
                  aria-label={isWishlisted ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                >
                  <Bookmark
                    className="w-4 h-4"
                    strokeWidth={1.6}
                    fill={isWishlisted ? 'var(--accent)' : 'none'}
                    color={isWishlisted ? 'var(--accent)' : 'var(--ink)'}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Purchase & Story Details Column */}
          <div
            className="lg:col-span-7 transition-opacity duration-200"
            style={{ opacity: detailsRevealed ? 1 : 0 }}
          >
            {/* Title in authentic Ruqaa */}
            <h1 className="font-ruqaa font-bold text-3xl sm:text-4xl lg:text-[46px] leading-[1.2] text-[var(--ink)]">
              {artwork.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm sm:text-base text-[var(--ink-60)]">
              <span className="font-ruqaa text-lg text-[var(--ink)]">{artwork.artist}</span>
              <span aria-hidden="true">·</span>
              <span>{artwork.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-meta text-xs">{artwork.year}</span>
            </div>

            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[var(--ink-60)] max-w-[600px]">
              {artwork.shortDesc}
            </p>

            {/* The Story Behind the Painting ("حكاية اللوحة") */}
            <div
              className="mt-6 p-5 sm:p-6 border border-[var(--ink-15)]"
              style={{ backgroundColor: 'var(--band)' }}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h2 className="font-ruqaa font-bold text-xl sm:text-2xl text-[var(--ink)]">
                  حكاية اللوحة — {artwork.storyTitle}
                </h2>
              </div>
              <div className="space-y-2.5 text-sm leading-7 text-[var(--ink)]/85">
                {artwork.storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
              <p className="mt-3 pt-3 border-t border-[var(--ink-15)] font-ruqaa text-base sm:text-lg text-[var(--accent)]">
                {artwork.storyQuote}
              </p>
            </div>

            {/* Dynamic EGP Price Block */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold tabular-nums text-[var(--ink)]">
                {formatEgp(unitPrice)}
              </span>
              {quantity > 1 && (
                <span className="text-sm text-[var(--ink-60)] tabular-nums">
                  (الإجمالي لـ {quantity} قطعة: {formatEgp(totalPrice)})
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-[var(--ink-60)] flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>الأسعار شاملة ضريبة القيمة المضافة.</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[var(--ink)] font-medium">
                <Truck className="w-3.5 h-3.5" />
                شحن مجاني للطلبات فوق {formatEgp(FREE_SHIPPING_THRESHOLD_EGP)}
              </span>
            </p>

            {/* Option Groups */}
            <div className="mt-7 space-y-6">
              {/* 1. Paper */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-semibold text-[var(--ink)]">نوع الورق</span>
                  <span className="text-[var(--ink-60)]">{selectedPaper.label}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {PAPER_OPTIONS.map((opt, idx) => {
                    const active = idx === paperIdx;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaperIdx(idx)}
                        className="min-h-[36px] px-3.5 py-1.5 text-xs sm:text-[13px] border transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--chip-on)' : 'transparent',
                          borderColor: active ? 'var(--chip-on)' : 'var(--ink-35)',
                          color: active ? 'var(--chip-ink)' : 'var(--ink)',
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        {opt.label}
                        {opt.priceDelta > 0 && (
                          <span className="mr-1.5 opacity-70 tabular-nums">
                            (+{opt.priceDelta} ج.م)
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Size */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-semibold text-[var(--ink)]">المقاس</span>
                  <span className="text-[var(--ink-60)]">{selectedSize.label}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {SIZE_OPTIONS.map((opt, idx) => {
                    const active = idx === sizeIdx;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSizeIdx(idx)}
                        className="min-h-[36px] px-3.5 py-1.5 text-xs sm:text-[13px] border transition-colors tabular-nums"
                        style={{
                          backgroundColor: active ? 'var(--chip-on)' : 'transparent',
                          borderColor: active ? 'var(--chip-on)' : 'var(--ink-35)',
                          color: active ? 'var(--chip-ink)' : 'var(--ink)',
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Signature */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-semibold text-[var(--ink)]">الإصدار والتوقيع</span>
                  <span className="text-[var(--ink-60)]">{selectedSignature.label}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {SIGNATURE_OPTIONS.map((opt, idx) => {
                    const active = idx === signatureIdx;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSignatureIdx(idx)}
                        className="min-h-[36px] px-3.5 py-1.5 text-xs sm:text-[13px] border transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--chip-on)' : 'transparent',
                          borderColor: active ? 'var(--chip-on)' : 'var(--ink-35)',
                          color: active ? 'var(--chip-ink)' : 'var(--ink)',
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        {opt.label}
                        {opt.priceDelta > 0 && (
                          <span className="mr-1.5 opacity-70 tabular-nums">
                            (+{opt.priceDelta} ج.م)
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Frame thumbnail chips */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-semibold text-[var(--ink)]">التأطير</span>
                  <span className="text-[var(--ink-60)]">{selectedFrame.label}</span>
                </div>
                <div className="grid grid-cols-3 gap-3 max-w-[440px]">
                  {FRAME_OPTIONS.map((opt, idx) => {
                    const active = idx === frameIdx;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFrameIdx(idx)}
                        className="flex flex-col items-center justify-between p-3 border transition-all min-h-[122px]"
                        style={{
                          backgroundColor: active ? 'var(--chip-on)' : 'rgba(255,255,255,0.4)',
                          borderColor: active ? 'var(--ink)' : 'var(--ink-15)',
                        }}
                      >
                        <div
                          className="w-10 h-14 overflow-hidden bg-[#FFF9F2] shadow-sm"
                          style={{
                            border:
                              opt.borderWidth > 0
                                ? `${Math.max(3, opt.borderWidth - 2)}px solid ${opt.borderColor}`
                                : '1px solid var(--ink-15)',
                          }}
                        >
                          <img
                            src={artwork.image}
                            alt={opt.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="mt-2 text-[11px] font-medium text-center leading-tight">
                          {opt.label}
                        </span>
                        <span className="text-[10px] text-[var(--ink-60)] tabular-nums">
                          {opt.priceDelta === 0 ? 'مشمول' : `+${opt.priceDelta} ج.م`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Buy Row: Quantity Stepper + Add to Bag */}
            <div className="mt-8 flex items-stretch gap-3.5 max-w-[560px]">
              <div
                className="flex items-center justify-between border px-2 w-[112px] h-[52px] shrink-0"
                style={{ borderColor: 'var(--ink-35)' }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center hover:bg-[var(--ink)]/5 transition-colors"
                  aria-label="تقليل الكمية"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-meta text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(9, q + 1))}
                  className="w-8 h-8 flex items-center justify-center hover:bg-[var(--ink)]/5 transition-colors"
                  aria-label="زيادة الكمية"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 h-[52px] flex items-center justify-center gap-2 font-ruqaa text-xl tracking-wide transition-colors"
                style={{
                  backgroundColor: justAdded ? '#2E120D' : 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                {justAdded ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>تمت الإضافة إلى الحقيبة</span>
                  </>
                ) : (
                  <span>أضف إلى الحقيبة — {formatEgp(totalPrice)}</span>
                )}
              </button>
            </div>

            {/* Trust payment note */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--ink-60)]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                فودافون كاش · إنستا باي · ميزة · فيزا · الدفع عند الاستلام
              </span>
            </div>

            {/* Accordions */}
            <div className="mt-9 border-t border-[var(--ink-35)] max-w-[600px]">
              {ACCORDION_ITEMS.map((item) => {
                const isOpen = openAccordion === item.id;
                return (
                  <div key={item.id} className="border-b border-[var(--ink-35)]">
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                      className="w-full min-h-[46px] py-3 flex items-center justify-between text-right font-medium text-sm sm:text-[15px]"
                      aria-expanded={isOpen}
                    >
                      <span>{item.title}</span>
                      <span
                        className="font-mono-meta text-lg leading-none transition-transform duration-300 inline-block"
                        style={{ transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)' }}
                      >
                        +
                      </span>
                    </button>
                    <div
                      className="overflow-hidden transition-[max-height,opacity] duration-300 ease-out"
                      style={{
                        maxHeight: isOpen ? '240px' : '0px',
                        opacity: isOpen ? 1 : 0,
                      }}
                    >
                      <p className="pb-4 text-xs sm:text-sm leading-relaxed text-[var(--ink-60)]">
                        {item.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* "Get the Collection" Band */}
      <div
        className="mt-10 py-12 md:py-16 transition-opacity duration-200"
        style={{
          backgroundColor: 'var(--band)',
          opacity: detailsRevealed ? 1 : 0,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-5 md:px-12">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="font-ruqaa font-bold text-3xl sm:text-4xl text-[var(--ink)]">
              أكمل مجموعتك من الرواق
            </h2>
            <button
              type="button"
              onClick={onOpenShopList}
              className="text-xs sm:text-sm border-b border-[var(--ink)] pb-0.5 hover:opacity-70 transition-opacity whitespace-nowrap"
            >
              تصفح كل المنتجات ({ARTWORKS.length}) ←
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
            {relatedArtworks.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={(e) => {
                  const box = e.currentTarget
                    .querySelector('.rel-art-frame')
                    ?.getBoundingClientRect();
                  onSelectArtwork(
                    rel,
                    box
                      ? {
                          left: box.left,
                          top: box.top,
                          width: box.width,
                          height: box.height,
                        }
                      : null
                  );
                }}
                className="group text-right flex flex-col"
              >
                <div className="rel-art-frame w-full aspect-[3/4] card-mat transition-transform duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:-translate-y-1.5">
                  <ArtworkVisual artwork={rel} compact />
                </div>
                <span className="mt-4 font-ruqaa font-bold text-base sm:text-lg text-[var(--ink)] leading-snug">
                  {rel.title}
                </span>
                <span className="text-xs text-[var(--ink-60)] mt-0.5">{rel.artist}</span>
                <span className="mt-1.5 font-mono-meta text-xs font-semibold text-[var(--ink)]">
                  {formatEgp(rel.basePriceEgp)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* View in Room Interactive Preview Modal */}
      {showRoomModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E120D]/60"
          onClick={() => setShowRoomModal(false)}
        >
          <div
            className="relative w-full max-w-[780px] overflow-hidden border border-[var(--ink-35)] shadow-2xl"
            style={{ backgroundColor: 'var(--page)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--ink-15)]">
              <div>
                <h3 className="font-ruqaa font-bold text-2xl">معاينة اللوحة على الحائط</h3>
                <p className="text-xs text-[var(--ink-60)]">
                  المقاس المختار: {selectedSize.label} · {selectedFrame.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRoomModal(false)}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[var(--ink)]/10"
                aria-label="إغلاق المعاينة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Warm architectural living-room wall visualization */}
            <div
              className="relative h-[420px] sm:h-[460px] flex flex-col items-center justify-end overflow-hidden"
              style={{
                background:
                  'linear-gradient(180deg, #F6E6D4 0%, #FCEFE2 64%, #DFC3A8 64.5%, #D3B294 100%)',
              }}
            >
              {/* Soft spotlight wash */}
              <div
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[420px] h-[300px] opacity-60"
                style={{
                  background:
                    'radial-gradient(ellipse at top, rgba(255,244,218,0.95), transparent 72%)',
                }}
              />

              {/* Scaled Painting on Wall */}
              <div
                className="relative mb-12 transition-all duration-300 shadow-[0_18px_36px_rgba(46,18,13,0.22)]"
                style={{
                  width: `${Math.round(145 * selectedSize.roomScale)}px`,
                  height: `${Math.round(194 * selectedSize.roomScale)}px`,
                }}
              >
                <ArtworkVisual artwork={artwork} frame={selectedFrame} />
              </div>

              {/* Minimalist Sofa Silhouette for true human scale reference */}
              <div className="w-[460px] max-w-[88%] flex flex-col items-center mb-3">
                <div className="w-[86%] h-14 rounded-t-xl bg-[#A44A39] border-t border-[#C46653] flex gap-2 px-3 pt-2">
                  <div className="flex-1 bg-[#923E2E] rounded-t-lg" />
                  <div className="flex-1 bg-[#923E2E] rounded-t-lg" />
                  <div className="flex-1 bg-[#923E2E] rounded-t-lg" />
                </div>
                <div className="w-full h-11 rounded-t-lg bg-[#8A3829] shadow-lg" />
                <div className="w-[92%] flex justify-between px-4">
                  <div className="w-2.5 h-5 bg-[#2E120D]" />
                  <div className="w-2.5 h-5 bg-[#2E120D]" />
                </div>
              </div>

              {/* Quick size switcher inside room view */}
              <div className="absolute bottom-3 left-4 flex items-center gap-1.5 bg-[var(--page)]/90 px-2 py-1.5 border border-[var(--ink-15)]">
                {SIZE_OPTIONS.map((sz, i) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setSizeIdx(i)}
                    className="px-2.5 py-1 text-[11px] font-mono-meta transition-colors"
                    style={{
                      backgroundColor: i === sizeIdx ? 'var(--ink)' : 'transparent',
                      color: i === sizeIdx ? 'var(--wall)' : 'var(--ink)',
                    }}
                  >
                    {sz.code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
