import React, { useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { SketchPreset } from '../types/keyboard';
import { SketchBlueprintSvg } from './SketchBlueprintSvg';

interface SketchModalProps {
  preset: SketchPreset | null;
  onClose: () => void;
  onLoadPreset: (preset: SketchPreset) => void;
}

export const SketchModal: React.FC<SketchModalProps> = ({ preset, onClose, onLoadPreset }) => {
  useEffect(() => {
    if (!preset) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [preset, onClose]);

  if (!preset) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sketch-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/12 bg-[#111115] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
          <div className="text-xs font-mono text-zinc-400">
            {preset.indexLabel} · Ficha de ingeniería óptica y háptica
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha técnica"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 border-b border-white/8">
          <div className="aspect-[4/3] w-full border-b md:border-b-0 md:border-r border-white/8 bg-[#0B0D12]">
            {preset.imageUrl ? (
              <img
                src={preset.imageUrl}
                alt={preset.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <SketchBlueprintSvg sketchId={preset.id} />
            )}
          </div>
          <div className="aspect-[4/3] w-full bg-[#0B0D12]">
            <SketchBlueprintSvg sketchId={preset.id} />
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 id="sketch-modal-title" className="font-display text-2xl font-semibold text-zinc-50">
              {preset.name} — {preset.subtitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">{preset.description}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-white/8 py-4">
            <div>
              <p className="text-xs text-zinc-400">Transparencia</p>
              <p className="mt-1 font-mono text-base font-medium tabular-nums text-zinc-50">
                {preset.specs.transparency}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-400">Índice refracción</p>
              <p className="mt-1 font-mono text-base font-medium tabular-nums text-zinc-50">
                {preset.specs.refraction}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-400">Frecuencia háptica</p>
              <p className="mt-1 font-mono text-base font-medium tabular-nums text-zinc-50">
                {preset.specs.frequency}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-400">Duración pulso</p>
              <p className="mt-1 font-mono text-base font-medium tabular-nums text-zinc-50">
                {preset.specs.latency}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/12 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => {
                onLoadPreset(preset);
                onClose();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-50 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Probar en teléfono vivo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
