import React from 'react';
import { GameControls } from '../../types';
import { Monitor, Smartphone, MousePointer, Hand } from 'lucide-react';
import { Card } from '../ui/Card';

interface ControlVisualizerProps {
  controls: GameControls;
  gameName: string;
}

export const ControlVisualizer: React.FC<ControlVisualizerProps> = ({
  controls,
  gameName,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Desktop Controls Box */}
      <Card className="space-y-3.5 bg-slate-900/70 border-slate-800 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-indigo-400 font-bold font-display text-sm">
          <Monitor className="w-4 h-4" />
          <span>Controles de Teclado & Ratón</span>
        </div>

        <div className="space-y-2">
          {controls.desktop.map((ctrl, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3 p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs"
            >
              <div className="flex items-center gap-1.5 flex-wrap">
                {ctrl.key.split(' / ').map((keyPart, kIndex) => (
                  <span key={kIndex} className="flex items-center gap-1">
                    {kIndex > 0 && <span className="text-slate-600 text-[10px]">ó</span>}
                    <kbd className="px-2 py-1 rounded-md bg-slate-800 border border-slate-700 font-mono font-bold text-[11px] text-slate-200 shadow-sm">
                      {keyPart}
                    </kbd>
                  </span>
                ))}
              </div>

              <span className="font-medium text-slate-300 text-right">
                {ctrl.action}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Mobile Touch Controls Box */}
      <Card className="space-y-3.5 bg-slate-900/70 border-slate-800 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-purple-400 font-bold font-display text-sm">
          <Smartphone className="w-4 h-4" />
          <span>Controles Táctiles & Gestos</span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 mt-0.5">
              <Hand className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-xs text-slate-200">
                Optimizado para Pantallas Táctiles
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {controls.mobile}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500 px-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Compatible con móviles iOS, Android, tablets y pantallas táctiles.</span>
        </div>
      </Card>
    </div>
  );
};
