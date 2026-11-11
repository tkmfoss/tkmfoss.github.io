import React, { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, ExternalLink, Maximize2 } from 'lucide-react';

interface PosterLightboxProps {
  imageUrl: string;
  title: string;
  subtitle?: string;
  date?: string;
  category?: string;
  onClose: () => void;
}

export const PosterLightbox: React.FC<PosterLightboxProps> = ({
  imageUrl,
  title,
  subtitle,
  date,
  category,
  onClose,
}) => {
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-xl animate-fadeIn"
      onClick={onClose}
    >
      {/* Top Header Toolbar */}
      <div
        className="w-full h-14 bg-[#0a0b0e]/90 border-b border-white/[0.08] px-4 sm:px-6 flex items-center justify-between z-10 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 overflow-hidden pr-2">
          {category && (
            <span className="px-2 py-0.5 rounded bg-[#00ff66]/10 border border-[#00ff66]/40 text-[#00ff66] font-mono text-[11px] shrink-0">
              {category}
            </span>
          )}
          <span className="text-white font-medium text-xs sm:text-sm truncate">{title}</span>
          {subtitle && (
            <span className="hidden md:inline font-mono text-xs text-[#e8edef]/50 shrink-0 truncate max-w-xs">
              · {subtitle}
            </span>
          )}
          {date && (
            <span className="hidden sm:inline font-mono text-xs text-[#e8edef]/45 shrink-0">
              // {date}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsZoomed((prev) => !prev)}
            className="giga-key px-3 py-1.5 text-[11px]"
            title={isZoomed ? 'Fit to Screen' : 'View Actual Size (100%)'}
          >
            {isZoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
            <span className="hidden md:inline">{isZoomed ? 'FIT' : '100%'}</span>
          </button>

          <a
            href={imageUrl}
            target="_blank"
            rel="noreferrer"
            download
            className="giga-key px-3 py-1.5 text-[11px]"
            title="Open Full Resolution Original"
          >
            <ExternalLink size={14} />
            <span className="hidden md:inline">ORIGINAL</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="giga-key px-3 py-1.5 text-[11px] hover:border-[#ff5555]/50"
            title="Close (Esc)"
          >
            <X size={15} />
            <span className="hidden md:inline">CLOSE</span>
          </button>
        </div>
      </div>

      {/* Main Poster Canvas */}
      <div
        className={`flex-1 w-full overflow-auto flex items-center justify-center p-3 sm:p-6 select-none ${
          isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
        }`}
        onClick={() => setIsZoomed((prev) => !prev)}
      >
        <div
          className="relative transition-all duration-200"
          onClick={(e) => {
            e.stopPropagation();
            setIsZoomed((prev) => !prev);
          }}
        >
          <img
            src={imageUrl}
            alt={title}
            className={`rounded-lg shadow-[0_0_60px_rgba(0,0,0,0.85)] border border-white/10 transition-all duration-200 ${
              isZoomed
                ? 'max-w-none w-auto h-auto'
                : 'max-h-[82vh] max-w-[90vw] w-auto h-auto object-contain mx-auto'
            }`}
          />
        </div>
      </div>

      {/* Bottom Status Hint */}
      <div
        className="w-full py-2.5 px-4 sm:px-6 bg-[#0a0b0e]/85 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-[#e8edef]/50 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 truncate">
          <Maximize2 size={12} className="text-[#00ff66] shrink-0" />
          <span className="truncate">FULL RESOLUTION POSTER // FOSS CELL ARCHIVE</span>
        </div>
        <div className="shrink-0 hidden xs:block">
          Click image to toggle {isZoomed ? 'fit view' : '100% zoom'} • ESC to close
        </div>
      </div>
    </div>
  );
};
