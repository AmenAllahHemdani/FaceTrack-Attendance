import React, { useMemo } from "react";

const ImageLightbox = ({ src, name, job, alt, onClose, anchor }) => {
  if (!src) return null;

  const positionStyle = useMemo(() => {
    if (!anchor || typeof window === "undefined") return { inset: 0 };
    const padding = 16;
    const cardWidth = 420;
    const cardHeight = 320;
    let left = anchor.x + 12;
    let top = anchor.y;
    if (left + cardWidth + padding > window.innerWidth) {
      left = anchor.x - cardWidth - 12;
    }
    if (top + cardHeight + padding > window.innerHeight) {
      top = window.innerHeight - cardHeight - padding;
    }
    if (top < padding) top = padding;
    if (left < padding) left = padding;
    return { position: "fixed", left, top };
  }, [anchor]);

  return (
    <div
      className="fixed inset-0 z-50 bg-transparent"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div style={positionStyle} onClick={(event) => event.stopPropagation()}>
        <div className="w-full max-w-lg sm:w-auto">
          <div className="overflow-hidden rounded-3xl border border-black bg-black p-8 shadow-2xl">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex shrink-0 justify-center sm:justify-start">
                <div className="relative h-60 w-60 rounded-full border border-white/30 bg-black p-2">
                  <img
                    src={src}
                    alt={alt || name || "Preview"}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-2xl font-display text-white">{name || "Unknown"}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.3em] text-mist/60">
                  {job || "No job title"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageLightbox;
