import React, { useState } from 'react';
import { Eye, Layers, Sparkles } from 'lucide-react';
import { SKETCH_PRESETS, SketchId, SketchPreset } from '../types/keyboard';
import { SketchBlueprintSvg } from './SketchBlueprintSvg';

interface SketchGalleryProps {
  activeSketchId: SketchId;
  onSelectSketch: (preset: SketchPreset) => void;
  onInspectSketch: (preset: SketchPreset) => void;
}

export const SketchGallery: React.FC<SketchGalleryProps> = ({
  activeSketchId,
  onSelectSketch,
  onInspectSketch,
}) => {
  const [viewMode, setViewMode] = useState<'render' | 'blueprint'>('render');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="bocetos" className="border-b border-white/8 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-zinc-400">
              01. Colección de bocetos conceptuales
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50"
              style={{ textWrap: 'balance' }}
            >
              Ocho direcciones de cristal, magia, naturaleza, cosmos y luz
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              Alterna entre las visualizaciones de concepto y los planos vectoriales de cada
              tecla, o carga cualquiera directamente en el teléfono interactivo.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-xl bg-zinc-900 p-1 border border-white/10 self-start md:self-auto shrink-0"
            role="group"
            aria-label="Modo de vista de bocetos"
          >
            <button
              type="button"
              onClick={() => setViewMode('render')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'render'
                  ? 'bg-zinc-50 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Vista conceptual
            </button>
            <button
              type="button"
              onClick={() => setViewMode('blueprint')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'blueprint'
                  ? 'bg-zinc-50 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Plano vectorial
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          {SKETCH_PRESETS.map((preset) => {
            const isSelected = activeSketchId === preset.id;
            const imgFailed = failedImages[preset.id];

            return (
              <article
                key={preset.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border transition-colors duration-200 bg-[#111115] ${
                  isSelected ? 'border-sky-400/60' : 'border-white/8 hover:border-white/18'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/8 bg-[#0B0D12]">
                  {viewMode === 'blueprint' || !preset.imageUrl || imgFailed ? (
                    <SketchBlueprintSvg sketchId={preset.id} />
                  ) : (
                    <img
                      src={preset.imageUrl}
                      alt={preset.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [preset.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
                      <span className="font-mono">
                        {preset.indexLabel} · Transparencia {preset.specs.transparency} ·{' '}
                        {preset.specs.frequency}
                      </span>
                      {isSelected && (
                        <span className="text-sky-400 font-medium whitespace-nowrap">
                          Activo en prototipo
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-display text-xl font-semibold text-zinc-50">
                        {preset.name}
                      </h3>
                      <p className="text-sm text-zinc-400 mt-0.5">{preset.subtitle}</p>
                    </div>

                    <p className="text-sm leading-relaxed text-zinc-300">{preset.description}</p>

                    <div className="space-y-1.5 border-t border-white/8 pt-4 text-xs text-zinc-400">
                      <p>
                        <span className="text-zinc-200 font-medium">Material:</span>{' '}
                        {preset.materialNote}
                      </p>
                      <p>
                        <span className="text-zinc-200 font-medium">Óptica:</span>{' '}
                        {preset.opticsNote}
                      </p>
                      <p>
                        <span className="text-zinc-200 font-medium">Háptica:</span>{' '}
                        {preset.hapticNote}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectSketch(preset)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
                        isSelected
                          ? 'bg-sky-400 text-zinc-950 hover:bg-sky-300'
                          : 'bg-zinc-50 text-zinc-950 hover:bg-zinc-200'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isSelected ? 'Boceto cargado' : 'Cargar en prototipo'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onInspectSketch(preset)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ver ficha técnica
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
