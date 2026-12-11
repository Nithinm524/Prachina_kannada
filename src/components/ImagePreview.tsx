import { useState, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Contrast,
  Crop,
  Maximize2,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Language } from '../types/inscription';
import { getCopy } from '../data/translations';
import { HERITAGE_EASE } from './motion/HeritageMotion';

interface ImagePreviewProps {
  imageUrl: string;
  fileName: string;
  language: Language;
  rotation: number;
  onRotateChange: (nextRotation: number) => void;
  onApplyCrop: (croppedDataUrl: string) => void;
}

export function ImagePreview({
  imageUrl,
  fileName,
  language,
  rotation,
  onRotateChange,
  onApplyCrop,
}: ImagePreviewProps) {
  const copy = getCopy(language);
  const [zoom, setZoom] = useState(1);
  const [enhanceContrast, setEnhanceContrast] = useState(false);
  const [isCropping, setIsCropping] = useState(false);
  const [cropBox, setCropBox] = useState({ x: 10, y: 10, w: 80, h: 80 });
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleZoomIn = () => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
  const handleReset = () => {
    setZoom(1);
    setEnhanceContrast(false);
    onRotateChange(0);
    setIsCropping(false);
  };

  const handleConfirmCrop = () => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const canvas = document.createElement('canvas');
    const sx = (cropBox.x / 100) * img.naturalWidth;
    const sy = (cropBox.y / 100) * img.naturalHeight;
    const sw = (cropBox.w / 100) * img.naturalWidth;
    const sh = (cropBox.h / 100) * img.naturalHeight;

    canvas.width = Math.max(1, Math.round(sw));
    canvas.height = Math.max(1, Math.round(sh));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const croppedUrl = canvas.toDataURL('image/jpeg', 0.92);
    onApplyCrop(croppedUrl);
    setIsCropping(false);
    setZoom(1);
    onRotateChange(0);
  };

  return (
    <div className="rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD] overflow-hidden shadow-md">
      {/* Studio Optical Toolbar */}
      <div className="px-4 py-3 border-b border-[#C49A45]/30 flex flex-wrap items-center justify-between gap-2 bg-[#E8D7B8]">
        <span className="text-xs font-bold text-[#713B36] truncate max-w-[180px] sm:max-w-xs">
          {fileName}
        </span>

        <div className="flex w-full flex-wrap items-center justify-end gap-1 sm:w-auto">
          <button
            type="button"
            onClick={handleZoomOut}
            title={copy.workspace.zoomOut}
            aria-label={copy.workspace.zoomOut}
            className="min-h-11 min-w-11 p-2 rounded-md text-[#292821] hover:bg-[#C49A45]/20 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs tabular-nums text-[#713B36] w-11 text-center font-bold">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            title={copy.workspace.zoomIn}
            aria-label={copy.workspace.zoomIn}
            className="min-h-11 min-w-11 p-2 rounded-md text-[#292821] hover:bg-[#C49A45]/20 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <span aria-hidden="true" className="mx-1 h-4 w-[1px] bg-[#C49A45]/40" />

          <button
            type="button"
            onClick={() => onRotateChange((rotation - 90 + 360) % 360)}
            title={copy.workspace.rotateLeft}
            aria-label={copy.workspace.rotateLeft}
            className="min-h-11 min-w-11 p-2 rounded-md text-[#292821] hover:bg-[#C49A45]/20 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onRotateChange((rotation + 90) % 360)}
            title={copy.workspace.rotateRight}
            aria-label={copy.workspace.rotateRight}
            className="min-h-11 min-w-11 p-2 rounded-md text-[#292821] hover:bg-[#C49A45]/20 transition-colors"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setEnhanceContrast((c) => !c)}
            title="Enhance stone carving contrast"
            aria-label="Enhance stone carving contrast"
            className={`min-h-11 min-w-11 p-2 rounded-md transition-colors ${
              enhanceContrast
                ? 'bg-[#713B36] text-[#F8F3E8]'
                : 'text-[#292821] hover:bg-[#C49A45]/20'
            }`}
          >
            <Contrast className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsCropping((c) => !c)}
            title={copy.workspace.cropToggle}
            aria-label={copy.workspace.cropToggle}
            className={`min-h-11 min-w-11 p-2 rounded-md transition-colors ${
              isCropping
                ? 'bg-[#C49A45] text-[#292821]'
                : 'text-[#292821] hover:bg-[#C49A45]/20'
            }`}
          >
            <Crop className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            title={copy.workspace.resetView}
            aria-label={copy.workspace.resetView}
            className="min-h-11 min-w-11 p-2 rounded-md text-[#292821] hover:bg-[#C49A45]/20 transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Optical Viewport */}
      <div className="relative h-[380px] sm:h-[460px] overflow-auto flex items-center justify-center p-6 bg-[#F8F3E8] heritage-grid-pattern">
        <div className="relative inline-block">
          <img
            ref={imgRef}
            src={imageUrl}
            alt={fileName}
            referrerPolicy="no-referrer"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              filter: enhanceContrast ? 'contrast(1.28) brightness(1.06)' : 'none',
              transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1), filter 160ms ease',
            }}
            className="max-h-[390px] max-w-full object-contain rounded-lg border border-[#C49A45]/50 shadow-xl select-none"
          />

          <AnimatePresence>
            {isCropping && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2, ease: HERITAGE_EASE }}
                className="absolute border-2 border-[#A95636] bg-[#C49A45]/15 pointer-events-none"
                style={{
                  left: `${cropBox.x}%`,
                  top: `${cropBox.y}%`,
                  width: `${cropBox.w}%`,
                  height: `${cropBox.h}%`,
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive Crop Controls */}
      <AnimatePresence>
        {isCropping && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.26, ease: HERITAGE_EASE }}
            className="overflow-hidden px-4 py-3.5 border-t border-[#C49A45]/30 bg-[#E8D7B8] space-y-3"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#594638] font-medium">Left ({cropBox.x}%)</span>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={cropBox.x}
                  onChange={(e) => {
                    const x = Number(e.target.value);
                    setCropBox((b) => ({ ...b, x, w: Math.min(b.w, 100 - x) }));
                  }}
                  className="w-full accent-[#713B36]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#594638] font-medium">Top ({cropBox.y}%)</span>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={cropBox.y}
                  onChange={(e) => {
                    const y = Number(e.target.value);
                    setCropBox((b) => ({ ...b, y, h: Math.min(b.h, 100 - y) }));
                  }}
                  className="w-full accent-[#713B36]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#594638] font-medium">Width ({cropBox.w}%)</span>
                <input
                  type="range"
                  min={20}
                  max={100 - cropBox.x}
                  value={cropBox.w}
                  onChange={(e) => setCropBox((b) => ({ ...b, w: Number(e.target.value) }))}
                  className="w-full accent-[#713B36]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#594638] font-medium">Height ({cropBox.h}%)</span>
                <input
                  type="range"
                  min={20}
                  max={100 - cropBox.y}
                  value={cropBox.h}
                  onChange={(e) => setCropBox((b) => ({ ...b, h: Number(e.target.value) }))}
                  className="w-full accent-[#713B36]"
                />
              </label>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCropping(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] hover:bg-[#EFE3CD]"
              >
                <X className="w-3.5 h-3.5" />
                {copy.workspace.cancelCrop}
              </button>
              <button
                type="button"
                onClick={handleConfirmCrop}
                className="heritage-shine inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-[#713B36] text-[#F8F3E8] hover:bg-[#5E2F2B]"
              >
                <Check className="w-3.5 h-3.5" />
                {copy.workspace.applyCrop}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
