import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Smartphone,
  Sparkles,
  Trash2,
  Moon,
  Sun,
  Laptop,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';
import { useUserStore } from '../store/userStore';
import { useGameStore } from '../store/gameStore';
import { useAchievementStore } from '../store/achievementStore';
import { storageService } from '../services/storageService';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ThemeMode } from '../types';

export const Settings: React.FC = () => {
  const {
    theme,
    sound,
    music,
    vibration,
    reducedMotion,
    setTheme,
    setSound,
    setMusic,
    setVibration,
    setReducedMotion,
  } = useSettingsStore();

  const { resetProgress } = useUserStore();
  const { resetAllGameData } = useGameStore();
  const { resetAchievements } = useAchievementStore();

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetSuccessMessage, setResetSuccessMessage] = useState(false);

  const handleConfirmReset = () => {
    storageService.clearAllData();
    resetProgress();
    resetAllGameData();
    resetAchievements();
    setIsResetModalOpen(false);
    setResetSuccessMessage(true);
    setTimeout(() => setResetSuccessMessage(false), 4000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-100">
          Ajustes de la Plataforma
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Personaliza tu experiencia visual, controles de sonido, vibración y almacenamiento.
        </p>
      </div>

      {resetSuccessMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>Todos los datos locales y puntuaciones han sido restablecidos con éxito.</span>
        </div>
      )}

      {/* 1. Theme / Appearance */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold font-display text-slate-100 flex items-center gap-2">
          <Moon className="w-4 h-4 text-indigo-400" />
          <span>Apariencia y Tema Visual</span>
        </h2>

        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { id: 'dark', label: 'Oscuro', icon: Moon },
              { id: 'light', label: 'Claro', icon: Sun },
              { id: 'system', label: 'Sistema', icon: Laptop },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setTheme(item.id as ThemeMode)}
              className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border transition-all cursor-pointer ${
                theme === item.id
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-500/10'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <item.icon className="w-5 h-5 mb-1.5" />
              <span className="text-xs font-semibold">{item.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* 2. Audio & Haptics */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold font-display text-slate-100 flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-indigo-400" />
          <span>Audio y Respuesta Háptica</span>
        </h2>

        <div className="divide-y divide-slate-800/80">
          {/* Sound FX */}
          <div className="flex items-center justify-between py-3">
            <div>
              <div className="text-sm font-semibold text-slate-200">Efectos de Sonido</div>
              <div className="text-xs text-slate-400">
                Sonidos de arcade al mover piezas, comer, ganar y completar niveles.
              </div>
            </div>
            <button
              onClick={() => setSound(!sound)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                sound ? 'bg-indigo-600' : 'bg-slate-800'
              }`}
              aria-label="Alternar efectos de sonido"
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                  sound ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Background Music */}
          <div className="flex items-center justify-between py-3">
            <div>
              <div className="text-sm font-semibold text-slate-200">Música de Fondo</div>
              <div className="text-xs text-slate-400">
                Sintonías retro y atmósferas envolventes durante las partidas.
              </div>
            </div>
            <button
              onClick={() => setMusic(!music)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                music ? 'bg-indigo-600' : 'bg-slate-800'
              }`}
              aria-label="Alternar música"
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                  music ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Vibration */}
          <div className="flex items-center justify-between py-3">
            <div>
              <div className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                <span>Vibración / Respuesta Táctil</span>
              </div>
              <div className="text-xs text-slate-400">
                Vibración háptica al pulsar botones, récords y game overs en móviles.
              </div>
            </div>
            <button
              onClick={() => setVibration(!vibration)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                vibration ? 'bg-indigo-600' : 'bg-slate-800'
              }`}
              aria-label="Alternar vibración"
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                  vibration ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>
      </Card>

      {/* 3. Accessibility */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold font-display text-slate-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Accesibilidad & Rendimiento</span>
        </h2>

        <div className="flex items-center justify-between py-2">
          <div>
            <div className="text-sm font-semibold text-slate-200">Reducción de Movimiento</div>
            <div className="text-xs text-slate-400">
              Desactiva transiciones complejas para mejorar rendimiento y comodidad visual.
            </div>
          </div>
          <button
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              reducedMotion ? 'bg-indigo-600' : 'bg-slate-800'
            }`}
            aria-label="Alternar reducción de movimiento"
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                reducedMotion ? 'left-7' : 'left-1'
              }`}
            />
          </button>
        </div>
      </Card>

      {/* 4. Privacy & Data Storage */}
      <Card className="space-y-3 bg-slate-900/60 border-slate-800">
        <h2 className="text-sm font-bold font-display text-slate-200">
          Privacidad y Almacenamiento Local
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          PIXELPLAY opera con arquitectura offline-first. Tus puntuaciones, favoritos, nivel, logros y configuración se guardan exclusivamente en el almacenamiento local de este dispositivo. No enviamos datos personales a servidores externos.
        </p>
      </Card>

      {/* 5. Danger Zone: Reset Data */}
      <Card className="border-rose-500/20 bg-rose-950/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-rose-400 font-display flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Zona de Peligro: Restablecer Datos</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Elimina tus puntuaciones, logros desbloqueados, nivel y progreso guardado.
            </p>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setIsResetModalOpen(true)}
            className="gap-2 shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>Eliminar mis datos</span>
          </Button>
        </div>
      </Card>

      {/* Reset Confirmation Modal */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="¿Restablecer todos los datos?"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs leading-relaxed flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <span>
              Esta acción es irreversible. Se borrarán tus mejores puntuaciones, tu racha de días, los logros desbloqueados y tu nivel de experiencia en este navegador.
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              size="md"
              onClick={() => setIsResetModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              size="md"
              onClick={handleConfirmReset}
            >
              Sí, eliminar todo
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
