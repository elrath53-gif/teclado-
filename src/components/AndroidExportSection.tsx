import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FolderArchive, Lock, Share2, ShieldCheck } from 'lucide-react';
import { KeyboardConfig } from '../types/keyboard';
import { AndroidFileArtifact, generateAndroidArtifacts } from '../utils/androidCodegen';
import { buildZipBlob } from '../utils/zipBuilder';

interface AndroidExportSectionProps {
  config: KeyboardConfig;
}

export const AndroidExportSection: React.FC<AndroidExportSectionProps> = ({ config }) => {
  const artifacts = useMemo(() => generateAndroidArtifacts(config), [config]);
  const visibleTabs = useMemo(
    () => artifacts.filter((a) => a.showTab !== false),
    [artifacts]
  );
  const [selectedId, setSelectedId] = useState<AndroidFileArtifact['id']>('manifest');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const activeArtifact = artifacts.find((a) => a.id === selectedId) ?? artifacts[0];

  const handleCopy = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(activeArtifact.content).then(() => {
      setCopiedId(activeArtifact.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    });
  };

  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.split('/').pop() ?? filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const createGitHubZipBlob = () =>
    buildZipBlob(
      artifacts.map((art) => ({
        path: art.filename,
        content: art.content,
      }))
    );

  const handleDownloadGitHubZip = () => {
    const zipBlob = createGitHubZipBlob();
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vitrokey-android-github.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShareToGitHub = async () => {
    const zipBlob = createGitHubZipBlob();
    const zipFile = new File([zipBlob], 'vitrokey-android-github.zip', {
      type: 'application/zip',
    });

    if (
      typeof navigator !== 'undefined' &&
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [zipFile] })
    ) {
      try {
        await navigator.share({
          title: 'VitroKey Android · Listo para GitHub',
          text: 'Proyecto completo VitroKey listo para subir a GitHub y compilar el APK.',
          files: [zipFile],
        });
        setShareStatus('Compartido correctamente');
        window.setTimeout(() => setShareStatus(null), 2400);
        return;
      } catch {
        // User cancelled or share unsupported for file type: fallback cleanly below
      }
    }

    handleDownloadGitHubZip();
    setShareStatus('ZIP descargado · Súbelo a GitHub');
    window.setTimeout(() => setShareStatus(null), 2600);
  };

  const handleDownloadJsonTheme = () => {
    const payload = JSON.stringify(
      {
        app: 'VitroKey Offline',
        privacy: 'zero-network-zero-telemetry',
        exportedAt: new Date().toISOString(),
        config,
      },
      null,
      2
    );
    handleDownloadFile('vitrokey-tema-local.json', payload);
  };

  return (
    <section id="android" className="border-b border-white/8 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-zinc-400">
              03. App nativa completa para Android · Lista para GitHub Actions
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50"
              style={{ textWrap: 'balance' }}
            >
              Descarga o comparte tu app nativa Android lista para usar como teclado real
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              El ZIP exportado ahora incluye una app nativa completa para Android con{' '}
              <strong className="font-medium text-zinc-200">pantalla de ajustes dentro del teléfono</strong>{' '}
              (24 paletas, 24 diseños de tecla, 20 FX con interruptores, 7 idiomas, altura/ancho/posición, modo una mano y gestos Gboard) y el
              servicio del sistema que{' '}
              <strong className="font-medium text-zinc-200">aparece solo al escribir</strong> en
              Galería, WhatsApp, Chrome o juegos, exactamente como Gboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadJsonTheme}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-sky-400" />
              Tema JSON
            </button>
            <button
              type="button"
              onClick={handleShareToGitHub}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-emerald-400" />
              {shareStatus ?? 'Compartir para GitHub'}
            </button>
            <button
              type="button"
              onClick={handleDownloadGitHubZip}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <FolderArchive className="w-4 h-4" />
              Descargar ZIP GitHub
            </button>
          </div>
        </div>

        {/* 3 Privacy & Compatibility Guarantees */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 border-y border-white/8 py-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              Sin permiso INTERNET en Android
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              El archivo <span className="font-mono text-zinc-300">AndroidManifest.xml</span>{' '}
              omite por completo <span className="font-mono text-zinc-300">INTERNET</span> y protege
              campos de contraseña automáticamente.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
              <Lock className="w-4 h-4 text-sky-400 shrink-0" />
              Ajustes en tu celular + solo teclado
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              Incluye <span className="font-mono text-zinc-300">VitroKeySettingsActivity</span>{' '}
              para activar y personalizar todo en Android; después solo emerge el teclado al tocar un
              buscador o chat.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
              <FolderArchive className="w-4 h-4 text-zinc-200 shrink-0" />
              7 idiomas, Canvas GPU e interruptores
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              Incluye <span className="font-mono text-zinc-300">VitroKeyFxCanvas</span>, escritura deslizando (Glide),
              deslizar ⌫ para borrar palabras, portapapeles fijable, dictado por voz y 24 estilos compilables en GitHub.
            </p>
          </div>
        </div>

        {/* Live Code Preview + GitHub Build Steps */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 overflow-hidden rounded-2xl border border-white/10 bg-[#111115]">
            {/* File Selector Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3 bg-[#0D0E13]">
              <div className="flex flex-wrap items-center gap-1.5">
                {visibleTabs.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setSelectedId(art.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                      activeArtifact.id === art.id
                        ? 'bg-zinc-50 text-zinc-950 font-semibold'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
                    }`}
                  >
                    {art.filename.split('/').pop()}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer"
                >
                  {copiedId === activeArtifact.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(activeArtifact.filename, activeArtifact.content)
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar
                </button>
              </div>
            </div>

            <div className="border-b border-white/8 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <span>{activeArtifact.description}</span>
              <span className="font-mono text-zinc-500">{activeArtifact.filename}</span>
            </div>

            <pre className="max-h-[400px] overflow-auto p-5 text-xs font-mono leading-relaxed text-zinc-200 bg-[#09090B]">
              <code>{activeArtifact.content}</code>
            </pre>
          </div>

          {/* 4-Step Guide to Build directly on GitHub */}
          <div className="lg:col-span-4 space-y-5 rounded-2xl border border-white/8 bg-[#111115] p-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-zinc-50">
                Listo para armar en GitHub
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Sin configurar Android Studio local si prefieres compilar directo en la nube de
                GitHub.
              </p>
            </div>

            <ol className="space-y-4 text-xs leading-relaxed text-zinc-300">
              <li className="space-y-1">
                <p className="font-semibold text-zinc-100">
                  01. Guarda en GitHub o descarga el ZIP
                </p>
                <p className="text-zinc-400">
                  Si guardas el proyecto en GitHub desde aquí, la carpeta{' '}
                  <span className="font-mono text-zinc-200">android/</span> y{' '}
                  <span className="font-mono text-zinc-200">.github/workflows/build-apk.yml</span>{' '}
                  ya se incluyen directo; o usa{' '}
                  <span className="font-mono text-zinc-200">Descargar ZIP GitHub</span> para subirlo
                  a un repo nuevo.
                </p>
              </li>
              <li className="space-y-1">
                <p className="font-semibold text-zinc-100">
                  02. Ejecuta o revisa Actions en GitHub
                </p>
                <p className="text-zinc-400">
                  Al guardar los cambios en GitHub, entra a la pestaña{' '}
                  <span className="font-mono text-zinc-200">Actions</span> y verás el flujo{' '}
                  <span className="font-mono text-zinc-200">Compilar VitroKey APK Offline</span>.
                </p>
              </li>
              <li className="space-y-1">
                <p className="font-semibold text-zinc-100">
                  03. Descarga el APK compilado
                </p>
                <p className="text-zinc-400">
                  Al terminar en verde, abre la ejecución en Actions y descarga{' '}
                  <span className="font-mono text-zinc-200">VitroKey-Teclado-Transparente-APK</span>
                  .
                </p>
              </li>
              <li className="space-y-1">
                <p className="font-semibold text-zinc-100">
                  04. Instala y activa el teclado
                </p>
                <p className="text-zinc-400">
                  Instala el APK, abre VitroKey para activarlo una vez en Ajustes del teléfono y
                  aparecerá solo cuando escribas.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};
