import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SketchGallery } from './components/SketchGallery';
import { PhoneKeyboardLab } from './components/PhoneKeyboardLab';
import { AndroidExportSection } from './components/AndroidExportSection';
import { OpticalAnatomy } from './components/OpticalAnatomy';
import { SketchModal } from './components/SketchModal';
import { DEFAULT_CONFIG, KeyboardConfig, SketchPreset } from './types/keyboard';

export default function App() {
  const [config, setConfig] = useState<KeyboardConfig>(DEFAULT_CONFIG);
  const [inspectedSketch, setInspectedSketch] = useState<SketchPreset | null>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplyPreset = (preset: SketchPreset) => {
    setConfig((prev) => ({
      ...prev,
      sketchId: preset.id,
      ...preset.defaultConfig,
      activeEffects: preset.defaultConfig.effectId
        ? [preset.defaultConfig.effectId, 'ripple']
        : prev.activeEffects,
    }));
  };

  const handleSelectSketchFromGallery = (preset: SketchPreset) => {
    handleApplyPreset(preset);
    scrollToSection('prototipo');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <Navbar onJumpToPrototype={() => scrollToSection('prototipo')} />

      <main>
        <HeroSection
          onExploreSketches={() => scrollToSection('bocetos')}
          onJumpToPrototype={() => scrollToSection('prototipo')}
        />

        <SketchGallery
          activeSketchId={config.sketchId}
          onSelectSketch={handleSelectSketchFromGallery}
          onInspectSketch={(preset) => setInspectedSketch(preset)}
        />

        <PhoneKeyboardLab
          config={config}
          onChangeConfig={setConfig}
          onApplyPreset={handleApplyPreset}
        />

        <AndroidExportSection config={config} />

        <OpticalAnatomy />
      </main>

      <footer className="border-t border-white/8 py-10">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-6 text-xs text-zinc-500">
          <p>VitroKey · Prototipo local sin recolección de datos y exportación Android offline</p>
          <div className="flex items-center gap-6">
            <a href="#bocetos" className="hover:text-zinc-300 transition-colors">
              Bocetos
            </a>
            <a href="#prototipo" className="hover:text-zinc-300 transition-colors">
              Prototipo
            </a>
            <a href="#android" className="hover:text-zinc-300 transition-colors">
              Android
            </a>
            <a href="#anatomia" className="hover:text-zinc-300 transition-colors">
              Anatomía
            </a>
          </div>
        </div>
      </footer>

      <SketchModal
        preset={inspectedSketch}
        onClose={() => setInspectedSketch(null)}
        onLoadPreset={handleSelectSketchFromGallery}
      />
    </div>
  );
}
