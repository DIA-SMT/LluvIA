import { useState, useEffect, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Maximize2, Minimize2, Download } from 'lucide-react';

interface ImageViewerProps {
  images: { src: string; title: string; description?: string }[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

export default function ImageViewer({ images, initialIndex = 0, isOpen, onClose }: ImageViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  }, [initialIndex, isOpen]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === '+' || e.key === '=') zoomIn();
      if (e.key === '-') zoomOut();
    },
    [isOpen, currentIndex]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!isOpen || images.length === 0) return null;

  const current = images[currentIndex];

  function next() {
    setCurrentIndex((i) => (i + 1) % images.length);
    resetView();
  }

  function prev() {
    setCurrentIndex((i) => (i - 1 + images.length) % images.length);
    resetView();
  }

  function zoomIn() {
    setZoom((z) => Math.min(z * 1.3, 5));
  }

  function zoomOut() {
    setZoom((z) => Math.max(z / 1.3, 0.3));
  }

  function resetView() {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (isDragging) {
      setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  }

  function handleMouseUp() {
    setIsDragging(false);
  }

  function handleWheel(e: React.WheelEvent) {
    e.preventDefault();
    if (e.deltaY < 0) zoomIn();
    else zoomOut();
  }

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-black/95 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-surface-800/80 px-4 py-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-white">{current.title}</h3>
          {current.description && (
            <p className="mt-0.5 truncate text-[11px] text-gray-400">{current.description}</p>
          )}
        </div>
        <div className="ml-4 flex items-center gap-1">
          {/* Page indicator */}
          {images.length > 1 && (
            <span className="mr-3 rounded-full bg-surface-600 px-3 py-1 text-xs font-mono text-gray-300">
              {currentIndex + 1} / {images.length}
            </span>
          )}
          {/* Zoom controls */}
          <button onClick={zoomOut} className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white" title="Alejar (-)">
            <ZoomOut size={16} />
          </button>
          <button onClick={() => resetView()} className="rounded-lg px-2 py-1 text-xs font-mono text-gray-400 transition-colors hover:bg-white/10 hover:text-white">
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={zoomIn} className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white" title="Acercar (+)">
            <ZoomIn size={16} />
          </button>
          <div className="mx-1 h-5 w-px bg-white/10" />
          {/* Close */}
          <button onClick={onClose} className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-500/20 hover:text-red-400" title="Cerrar (Esc)">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Image area */}
      <div
        className="relative flex-1 overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        style={{ cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center transition-transform"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
            transition: isDragging ? 'none' : 'transform 0.2s ease',
          }}
        >
          <img
            src={current.src}
            alt={current.title}
            className="max-h-full max-w-full object-contain select-none"
            draggable={false}
          />
        </div>

        {/* Navigation arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-surface-800/80 p-3 text-gray-400 backdrop-blur-sm transition-all hover:border-brand-cyan/30 hover:bg-surface-700 hover:text-white"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={next}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-surface-800/80 p-3 text-gray-400 backdrop-blur-sm transition-all hover:border-brand-cyan/30 hover:bg-surface-700 hover:text-white"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto border-t border-white/10 bg-surface-800/80 px-4 py-3">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => { setCurrentIndex(i); resetView(); }}
              className={`flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                i === currentIndex
                  ? 'border-brand-cyan shadow-glow'
                  : 'border-transparent opacity-50 hover:opacity-80'
              }`}
            >
              <img
                src={img.src}
                alt={img.title}
                className="h-14 w-20 object-cover"
                draggable={false}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
