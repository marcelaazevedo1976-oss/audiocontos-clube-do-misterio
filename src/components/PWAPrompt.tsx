import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";

export function PWAPrompt() {
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      });
    }

    const isStandAloneMatch = window.matchMedia("(display-mode: standalone)").matches;
    const isNavigatorStandalone = (window.navigator as any).standalone === true;
    if (isStandAloneMatch || isNavigatorStandalone) {
      setIsStandalone(true);
      return;
    }

    const hasDismissed = sessionStorage.getItem("audiocontos_pwa_dismissed");
    const hasHidden = localStorage.getItem("audiocontos_pwa_hidden");

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));
    setIsAndroid(/android/.test(userAgent));

    if (!hasDismissed && !hasHidden) {
      setShowPrompt(true);
    }
    setIsReady(true);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  if (!isReady || isStandalone || !showPrompt) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    const hidePermanently = window.confirm(
      "Deseja ocultar este aviso de instalação permanentemente?\n\nOK: Nunca mais mostrar.\nCancelar: Ocultar apenas por agora."
    );
    if (hidePermanently) {
      localStorage.setItem("audiocontos_pwa_hidden", "true");
    } else {
      sessionStorage.setItem("audiocontos_pwa_dismissed", "true");
    }
    setShowPrompt(false);
  };

  const showIOSInstructions = isIOS || (!isIOS && !isAndroid);
  const showAndroidInstructions = isAndroid || (!isIOS && !isAndroid);

  return (
    <div className="fixed bottom-4 left-3 right-3 z-50 mx-auto max-w-md max-h-[85vh] overflow-y-auto rounded-lg border border-[#d4af37]/50 bg-[#0f172a]/95 p-4 shadow-2xl backdrop-blur-md">
      <button
        onClick={handleDismiss}
        className="absolute right-2 top-2 text-muted-foreground hover:text-[#d4af37] transition-colors cursor-pointer"
        aria-label="Fechar"
      >
        <X size={18} />
      </button>

      <div className="flex items-start gap-3 pr-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/40 bg-background overflow-hidden">
          <img src="/favicon.png" alt="Icon" className="h-full w-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-sm sm:text-base font-semibold text-[#d4af37] leading-snug">
            Instale o aplicativo na tela do seu celular
          </h3>

          <div className="mt-2 space-y-3 text-xs text-slate-200 leading-relaxed">
            {showIOSInstructions && (
              <div>
                <p className="font-semibold text-[#d4af37]">No iPhone (Safari):</p>
                <ol className="mt-1 list-decimal list-inside space-y-1">
                  <li>Toque nos três risquinhos ☰ na barra de baixo da tela.</li>
                  <li>Toque em Compartilhar.</li>
                  <li>Role para baixo e toque em “Adicionar à Tela de Início”.</li>
                  <li>Toque em Adicionar, no canto de cima.</li>
                </ol>
              </div>
            )}

            {showAndroidInstructions && (
              <div>
                <p className="font-semibold text-[#d4af37]">No Android (Chrome):</p>
                <ol className="mt-1 list-decimal list-inside space-y-1">
                  <li>Toque nos três pontinhos ⋮ no canto de cima da tela.</li>
                  <li>Toque em “Instalar aplicativo” ou “Adicionar à tela inicial”.</li>
                  <li>Toque em Instalar ou Adicionar para confirmar.</li>
                </ol>
                {deferredPrompt && (
                  <button
                    onClick={handleInstallClick}
                    className="mt-2 bg-[#d4af37] hover:bg-[#b8952f] text-black font-bold inline-flex items-center justify-center rounded-sm px-3 py-2 text-xs uppercase tracking-widest cursor-pointer shadow-md transition-colors w-full"
                  >
                    <Download size={14} className="mr-2" />
                    Instalar App
                  </button>
                )}
              </div>
            )}

            <p className="text-[11px] text-slate-300 border-t border-[#d4af37]/20 pt-2">
              Pronto! O ícone fica na tela do seu celular e você abre o clube direto, sem precisar procurar o link.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
