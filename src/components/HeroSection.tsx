import React, { useState } from 'react';
import { ArrowDownRight, SlidersHorizontal } from 'lucide-react';

interface HeroSectionProps {
  onExploreSketches: () => void;
  onJumpToPrototype: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreSketches,
  onJumpToPrototype,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="inicio" className="border-b border-white/8">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-wide text-zinc-400">
                Estudio de diseño industrial · Teclado móvil óptico
              </p>

              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-zinc-50 leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Teclado móvil transparente con luz y respuesta háptica tornasol
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-zinc-300">
                Cuatro bocetos de concepto para un teclado celular de cristal flotante con
                iluminación brillante, espectro dicróico personalizable, efectos dinámicos al
                escribir y vibración táctil calibrada al milisegundo.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onExploreSketches}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-zinc-950 bg-zinc-50 rounded-xl hover:bg-zinc-200 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                Explorar bocetos
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onJumpToPrototype}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-zinc-100 bg-zinc-900 border border-white/12 rounded-xl hover:bg-zinc-800 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <SlidersHorizontal className="w-4 h-4 text-sky-400" />
                Abrir laboratorio en vivo
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] lg:min-h-[400px] overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
              {!imgError ? (
                <img
                  src="/src/assets/images/hero_transparent_keyboard_1795809935808.jpg"
                  alt="Render conceptual de teclado móvil transparente con bordes de luz tornasol sobre pantalla oscura"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-sky-950/40 p-8 text-center">
                  <span className="font-display text-lg font-medium text-zinc-200">
                    VitroKey · Concepto Óptico
                  </span>
                  <span className="mt-1 text-xs text-zinc-400">
                    Cristal biselado con iluminación dicróica perimetral
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-zinc-300">
                <span>Concepto maestro · Cristal biselado y difusor tornasol</span>
                <span className="font-mono tabular-nums text-zinc-400">1.52 nD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column unboxed specs strip */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-8 border-t border-white/8 pt-8">
          <div>
            <p className="font-mono text-2xl font-medium tabular-nums text-zinc-50">16</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">Diseños de tecla y forma</p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Línea en L, neón cristal, prisma 3D, bisel y 5 tamaños
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium tabular-nums text-zinc-50">16</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">Espectros neón tornasol</p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Paletas dicróicas transparentes y selector libre
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium tabular-nums text-zinc-50">12</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">Efectos FX por GPU</p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Onda, lluvia, rastro, aurora, chispa y escáner
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium tabular-nums text-zinc-50">7 Idiomas</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">Nativo Android sin red</p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Compatible con apps, navegadores y listo para GitHub
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
