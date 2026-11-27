import React, { useState } from 'react';

interface AnatomyLayer {
  id: string;
  index: string;
  title: string;
  thickness: string;
  metricLabel: string;
  summary: string;
  accent: string;
}

const ANATOMY_LAYERS: AnatomyLayer[] = [
  {
    id: 'glass',
    index: '01',
    title: 'Capa de Cristal Hidrofóbico',
    thickness: '0.35 mm',
    metricLabel: '96% transmisión óptica',
    summary:
      'Superficie superior antirreflejo con bisel micro-curvado que permite deslizar el pulgar sin fricción y mantiene legible la aplicación detrás del teclado.',
    accent: '#FAFAFA',
  },
  {
    id: 'dichroic',
    index: '02',
    title: 'Película Dicróica Tornasol',
    thickness: '0.12 mm',
    metricLabel: '1.52–1.64 nD',
    summary:
      'Lámina interferencial ultradelgada que descompone la luz perimetral en tonos cian, rosa, ámbar y violeta según el ángulo de inclinación del teléfono.',
    accent: '#F472B6',
  },
  {
    id: 'led',
    index: '03',
    title: 'Guía de Luz Micro-LED Dinámica',
    thickness: '0.28 mm',
    metricLabel: '120 Hz animación',
    summary:
      'Matriz perimetral de diodos que proyecta ondas expansivas, rastros prismáticos o destellos puntuales al instante sin saturar la transparencia central.',
    accent: '#38BDF8',
  },
  {
    id: 'haptic',
    index: '04',
    title: 'Actuador Háptico Lineal (LRA)',
    thickness: '1.40 mm',
    metricLabel: '8–18 ms respuesta',
    summary:
      'Motor resonante de eje X que sincroniza la onda visual con un impulso seco de alta precisión, diferenciando letras, espacio y borrado al tacto.',
    accent: '#34D399',
  },
];

export const OpticalAnatomy: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('dichroic');
  const activeLayer = ANATOMY_LAYERS.find((l) => l.id === selectedId) ?? ANATOMY_LAYERS[1];

  return (
    <section id="anatomia" className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-zinc-400">
            03. Arquitectura óptica y mecánica
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Cómo se construye la sensación de cristal con luz viva
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Selecciona cualquiera de las cuatro capas del conjunto para inspeccionar su función
            en la transparencia, el brillo tornasol y la respuesta háptica.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Interactive Exploded Isometric SVG Stack */}
          <div className="lg:col-span-6 rounded-2xl border border-white/8 bg-[#111115] p-6 sm:p-8">
            <svg
              viewBox="0 0 480 360"
              className="w-full h-auto"
              role="img"
              aria-label="Diagrama de capas del teclado transparente"
            >
              <defs>
                <linearGradient id="tornasol-layer" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.65" />
                  <stop offset="50%" stopColor="#F472B6" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              {ANATOMY_LAYERS.map((layer, idx) => {
                const isSelected = layer.id === selectedId;
                const yOffset = 58 + idx * 62;
                const points = `240,${yOffset} 410,${yOffset + 44} 240,${yOffset + 88} 70,${
                  yOffset + 44
                }`;

                return (
                  <g
                    key={layer.id}
                    onClick={() => setSelectedId(layer.id)}
                    className="cursor-pointer transition-opacity duration-150"
                    opacity={isSelected ? 1 : 0.48}
                  >
                    <polygon
                      points={points}
                      fill={
                        layer.id === 'dichroic'
                          ? 'url(#tornasol-layer)'
                          : layer.id === 'led'
                          ? 'rgba(56, 189, 248, 0.14)'
                          : layer.id === 'haptic'
                          ? 'rgba(52, 211, 153, 0.14)'
                          : 'rgba(255, 255, 255, 0.08)'
                      }
                      stroke={isSelected ? layer.accent : 'rgba(255,255,255,0.28)'}
                      strokeWidth={isSelected ? '2' : '1'}
                    />
                    <text
                      x="30"
                      y={yOffset + 48}
                      fill={isSelected ? '#FAFAFA' : '#71717A'}
                      fontSize="12"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {layer.index}
                    </text>
                    <text
                      x="430"
                      y={yOffset + 48}
                      fill={isSelected ? layer.accent : '#71717A'}
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {layer.thickness}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Interactive Layer Selector List */}
          <div className="lg:col-span-6 divide-y divide-white/8 border-y border-white/8">
            {ANATOMY_LAYERS.map((layer) => {
              const isSelected = layer.id === selectedId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setSelectedId(layer.id)}
                  className={`w-full py-5 px-4 text-left transition-colors duration-150 cursor-pointer ${
                    isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-zinc-400 tabular-nums">
                        {layer.index}.
                      </span>
                      <span className="font-display text-base font-semibold text-zinc-100 truncate">
                        {layer.title}
                      </span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-zinc-400 shrink-0">
                      {layer.thickness} · {layer.metricLabel}
                    </span>
                  </div>
                  {isSelected && (
                    <p className="mt-2.5 pl-7 text-sm leading-relaxed text-zinc-300">
                      {layer.summary}
                    </p>
                  )}
                </button>
              );
            })}

            <div className="py-4 px-4 flex items-center justify-between text-xs text-zinc-400">
              <span>Capa seleccionada: {activeLayer.title}</span>
              <span className="font-mono tabular-nums text-zinc-300">
                Espesor total: 2.15 mm
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
