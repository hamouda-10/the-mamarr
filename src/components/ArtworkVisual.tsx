import React from 'react';
import { ArtworkItem, FrameOption } from '../data/artworks';

interface ArtworkVisualProps {
  artwork: ArtworkItem;
  frame?: FrameOption;
  className?: string;
  compact?: boolean;
}

/**
 * Renders an artwork cleanly according to its product type:
 * single fine-art print, stretched museum canvas, 2-panel diptych,
 * 3-panel triptych, complete 6-print collector box set, or postcard set.
 */
export const ArtworkVisual: React.FC<ArtworkVisualProps> = ({
  artwork,
  frame,
  className = '',
  compact = false,
}) => {
  const frameBorderColor = frame?.borderColor ?? 'transparent';
  const hasFrame = Boolean(frame && frame.borderWidth > 0);
  const frameThickness = compact ? 3 : frame?.borderWidth ?? 0;

  const frameWrapperStyle: React.CSSProperties = hasFrame
    ? {
        border: `${frameThickness}px solid ${frameBorderColor}`,
        padding: compact ? '2px' : '6px',
        backgroundColor: '#FFF9F2',
      }
    : {};

  if (artwork.layoutType === 'triptych' && artwork.secondaryImages && artwork.secondaryImages.length >= 3) {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-[#EFE0CE] ${
          compact ? 'p-1.5 gap-1' : 'p-4 sm:p-5 gap-2.5'
        } ${className}`}
      >
        {artwork.secondaryImages.slice(0, 3).map((src, idx) => (
          <div
            key={idx}
            className="flex-1 h-[84%] overflow-hidden shadow-md bg-[#FFF8F0]"
            style={{
              border: `${compact ? 2 : hasFrame ? frameThickness - 1 : 4}px solid ${
                hasFrame ? frameBorderColor : '#C99A3E'
              }`,
            }}
          >
            <img
              src={src}
              alt={`${artwork.title} - ${idx + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    );
  }

  if (artwork.layoutType === 'diptych' && artwork.secondaryImages && artwork.secondaryImages.length >= 2) {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-[#EFE0CE] ${
          compact ? 'p-1.5 gap-1.5' : 'p-5 gap-3.5'
        } ${className}`}
      >
        {artwork.secondaryImages.slice(0, 2).map((src, idx) => (
          <div
            key={idx}
            className="flex-1 h-[88%] overflow-hidden shadow-md bg-[#FFF8F0]"
            style={{
              border: `${compact ? 2 : hasFrame ? frameThickness - 1 : 4}px solid ${
                hasFrame ? frameBorderColor : '#2E120D'
              }`,
            }}
          >
            <img
              src={src}
              alt={`${artwork.title} - ${idx + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    );
  }

  if (artwork.layoutType === 'boxset' && artwork.secondaryImages && artwork.secondaryImages.length >= 6) {
    return (
      <div
        className={`relative w-full h-full flex flex-col justify-between bg-[#2E120D] ${
          compact ? 'p-1.5 gap-1' : 'p-4 gap-2.5'
        } ${className}`}
      >
        <div className="grid grid-cols-3 gap-1.5 flex-1">
          {artwork.secondaryImages.slice(0, 6).map((src, idx) => (
            <div key={idx} className="overflow-hidden border border-[#C99A3E]/50 bg-[#FCEFE2]">
              <img
                src={src}
                alt={`${artwork.title} - ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
        {!compact && (
          <div className="flex items-center justify-between pt-1 border-t border-[#C99A3E]/40 text-[#FCEFE2]">
            <span className="font-ruqaa text-xs tracking-wide">صندوق رواق الحكايات</span>
            <span className="font-mono-meta text-[10px] text-[#F7C3AC]">٦ لوحات + كتيب</span>
          </div>
        )}
      </div>
    );
  }

  if (artwork.layoutType === 'postcards' && artwork.secondaryImages && artwork.secondaryImages.length >= 4) {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-[#EFE0CE] overflow-hidden ${className}`}
      >
        <div className="relative w-[82%] h-[82%]">
          <img
            src={artwork.secondaryImages[0]}
            alt={artwork.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-[68%] h-[78%] object-cover shadow-md border-2 border-[#FFF8F0] -rotate-6 translate-x-1 translate-y-2"
          />
          <img
            src={artwork.secondaryImages[1]}
            alt={artwork.title}
            referrerPolicy="no-referrer"
            className="absolute top-1 left-2 w-[68%] h-[78%] object-cover shadow-md border-2 border-[#FFF8F0] rotate-6"
          />
          <img
            src={artwork.secondaryImages[2]}
            alt={artwork.title}
            referrerPolicy="no-referrer"
            className="absolute bottom-0 left-[16%] w-[68%] h-[78%] object-cover shadow-lg border-[3px] border-[#FFF8F0]"
          />
        </div>
      </div>
    );
  }

  if (artwork.layoutType === 'canvas') {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-[#EFE0CE] ${
          compact ? 'p-1.5' : 'p-4'
        } ${className}`}
      >
        <div
          className="relative w-full h-full overflow-hidden"
          style={{
            boxShadow: compact
              ? '3px 4px 0 rgba(46,18,13,0.28)'
              : '6px 8px 0 rgba(46,18,13,0.25), 0 14px 28px rgba(46,18,13,0.18)',
            border: hasFrame
              ? `${frameThickness}px solid ${frameBorderColor}`
              : `${compact ? 2 : 5}px solid #C99A3E`,
          }}
        >
          <img
            src={artwork.image}
            alt={artwork.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          {/* Subtle woven canvas sheen */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, #2E120D 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, #2E120D 0 1px, transparent 1px 4px)',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#F3DFC8] ${className}`}
      style={frameWrapperStyle}
    >
      <img
        src={artwork.image}
        alt={artwork.title}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover block"
      />
    </div>
  );
};
