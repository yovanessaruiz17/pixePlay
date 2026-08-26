import React, { useState, useEffect } from 'react';
import { Download, Sparkles, X } from 'lucide-react';
import { pwaService } from '../../services/pwaService';
import { Button } from '../ui/Button';

export const PwaInstallBanner: React.FC = () => {
  const [canInstall, setCanInstall] = useState(pwaService.isInstallable());
  const [isDismissed, setIsDismissed] = useState(false);
  const [isInstalled, setIsInstalled] = useState(pwaService.isStandalone());

  useEffect(() => {
    const unsubscribe = pwaService.subscribe(() => {
      setCanInstall(pwaService.isInstallable());
      setIsInstalled(pwaService.isStandalone());
    });
    return unsubscribe;
  }, []);

  if (!canInstall || isDismissed || isInstalled) {
    return null;
  }

  const handleInstall = async () => {
    const success = await pwaService.promptInstall();
    if (success) {
      setIsDismissed(true);
    }
  };

  return (
    <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-purple-950/80 border-y sm:border border-indigo-500/30 sm:rounded-2xl p-3 sm:p-4 mb-6 shadow-xl shadow-indigo-950/40 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instalar PIXELPLAY</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              Juega a pantalla completa, más rápido y 100% offline en tu dispositivo.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="primary" size="sm" onClick={handleInstall} className="gap-1.5">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Instalar App</span>
            <span className="sm:hidden">Instalar</span>
          </Button>
          <button
            onClick={() => setIsDismissed(true)}
            className="p-1.5 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Cerrar aviso de instalación"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
