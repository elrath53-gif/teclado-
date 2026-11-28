import React from 'react';
import { SketchId } from '../types/keyboard';

interface SketchBlueprintSvgProps {
  sketchId: SketchId;
}

export const SketchBlueprintSvg: React.FC<SketchBlueprintSvgProps> = ({ sketchId }) => {
  const accentMap: Record<SketchId, { primary: string; secondary: string; label: string }> = {
    prisma: {
      primary: '#38BDF8',
      secondary: '#F472B6',
      label: 'Bisel curvo R2.4 mm · Refracción perimetral',
    },
    borde: {
      primary: '#6366F1',
      secondary: '#38BDF8',
      label: 'Contorno micro-LED 0.4 mm · Centro transparente 96%',
    },
    opalo: {
      primary: '#FDBA74',
      secondary: '#FB7185',
      label: 'Difusor satinado 18 px · Cámara de amortiguación',
    },
    aurora: {
      primary: '#22D3EE',
      secondary: '#34D399',
      label: 'Corte prismático 45° · Matriz multi-ángulo',
    },
    magia: {
      primary: '#C084FC',
      secondary: '#FACC15',
      label: 'Sigilos arcanos · Halo amatista y oro astral',
    },
    'cristal-luz': {
      primary: '#FFFFFF',
      secondary: '#BAE6FD',
      label: 'Vidrio puro 96% · Cáusticas de luz blanca',
    },
    naturaleza: {
      primary: '#34D399',
      secondary: '#FDE047',
      label: 'Gota botánica · Esporas y rocío bioluminiscente',
    },
    cosmos: {
      primary: '#818CF8',
      secondary: '#E879F9',
      label: 'Polvo estelar · Nebulosa galáctica profunda',
    },
  };

  const palette = accentMap[sketchId];

  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#0B0D12] p-5 select-none">
      <svg
        viewBox="0 0 420 260"
        className="w-full h-full max-h-[220px]"
        aria-label={`Plano técnico de ${sketchId}`}
      >
        <defs>
          <linearGradient id={`grad-${sketchId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.primary} stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FAFAFA" stopOpacity="0.45" />
            <stop offset="100%" stopColor={palette.secondary} stopOpacity="0.9" />
          </linearGradient>
          <pattern id={`grid-${sketchId}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>

        <rect x="0" y="0" width="420" height="260" fill={`url(#grid-${sketchId})`} />

        {/* Crosshair alignment marks */}
        <path d="M 20 12 L 20 24 M 14 18 L 26 18" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
        <path
          d="M 400 236 L 400 248 M 394 242 L 406 242"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1"
        />

        {/* Mini wireframe keyboard rows */}
        {[0, 1, 2].map((rowIdx) => {
          const cols = rowIdx === 2 ? 7 : 9;
          const keyW = 34;
          const gap = 6;
          const totalW = cols * keyW + (cols - 1) * gap;
          const startX = (420 - totalW) / 2;
          const y = 42 + rowIdx * 46;

          return Array.from({ length: cols }).map((_, colIdx) => {
            const x = startX + colIdx * (keyW + gap);
            const isHighlighted =
              (rowIdx === 1 && colIdx === 4) || (sketchId === 'aurora' && rowIdx === 0 && colIdx === 2);

            return (
              <g key={`${rowIdx}-${colIdx}`}>
                {sketchId === 'aurora' ? (
                  <polygon
                    points={`${x + 5},${y} ${x + keyW - 5},${y} ${x + keyW},${y + 5} ${x + keyW},${
                      y + 34
                    } ${x + keyW - 5},${y + 39} ${x + 5},${y + 39} ${x},${y + 34} ${x},${y + 5}`}
                    fill={isHighlighted ? 'rgba(34,211,238,0.14)' : 'rgba(255,255,255,0.02)'}
                    stroke={isHighlighted ? `url(#grad-${sketchId})` : 'rgba(255,255,255,0.22)'}
                    strokeWidth={isHighlighted ? '1.6' : '0.9'}
                  />
                ) : (
                  <rect
                    x={x}
                    y={y}
                    width={keyW}
                    height={38}
                    rx={sketchId === 'opalo' ? 11 : sketchId === 'borde' ? 6 : 9}
                    fill={
                      sketchId === 'opalo'
                        ? 'rgba(255,255,255,0.06)'
                        : isHighlighted
                        ? 'rgba(56,189,248,0.12)'
                        : 'transparent'
                    }
                    stroke={
                      isHighlighted || sketchId === 'borde'
                        ? `url(#grad-${sketchId})`
                        : 'rgba(255,255,255,0.24)'
                    }
                    strokeWidth={isHighlighted ? '1.75' : '0.95'}
                    strokeDasharray={sketchId === 'borde' && !isHighlighted ? '4 2' : undefined}
                  />
                )}
                {isHighlighted && (
                  <>
                    <circle
                      cx={x + keyW / 2}
                      cy={y + 19}
                      r="26"
                      fill="none"
                      stroke={palette.primary}
                      strokeOpacity="0.45"
                      strokeWidth="0.9"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={x + keyW / 2}
                      cy={y + 19}
                      r="42"
                      fill="none"
                      stroke={palette.secondary}
                      strokeOpacity="0.28"
                      strokeWidth="0.8"
                    />
                  </>
                )}
              </g>
            );
          });
        })}

        {/* Spacebar blueprint */}
        <rect
          x="105"
          y="182"
          width="210"
          height="36"
          rx={sketchId === 'opalo' ? 12 : 8}
          fill={sketchId === 'opalo' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)'}
          stroke={`url(#grad-${sketchId})`}
          strokeWidth="1.2"
        />

        {/* Dimension callout lines */}
        <line x1="56" y1="236" x2="364" y2="236" stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />
        <line x1="56" y1="230" x2="56" y2="242" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
        <line x1="364" y1="230" x2="364" y2="242" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
        <text
          x="210"
          y="251"
          textAnchor="middle"
          fill="rgba(255,255,255,0.5)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          {palette.label}
        </text>
      </svg>
    </div>
  );
};
