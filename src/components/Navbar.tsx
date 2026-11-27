import React from 'react';

interface NavbarProps {
  onJumpToPrototype: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onJumpToPrototype }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#09090B]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#inicio"
          className="font-display text-lg font-semibold tracking-tight text-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 rounded-sm"
        >
          VitroKey
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400">
          <a
            href="#bocetos"
            className="hover:text-zinc-50 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Bocetos
          </a>
          <a
            href="#prototipo"
            className="hover:text-zinc-50 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Prototipo
          </a>
          <a
            href="#android"
            className="hover:text-zinc-50 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Android
          </a>
          <a
            href="#anatomia"
            className="hover:text-zinc-50 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Anatomía
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onJumpToPrototype}
            className="px-4 py-2 text-xs font-semibold text-zinc-950 bg-zinc-50 rounded-lg hover:bg-zinc-200 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            Probar teclado
          </button>
        </div>
      </div>
    </header>
  );
};
