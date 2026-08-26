import React, { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useAchievementStore } from '../../store/achievementStore';
import { GameIcon } from '../common/GameIcon';

export const ToastNotificationContainer: React.FC = () => {
  const { activeToasts, removeToast } = useAchievementStore();

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {activeToasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

interface ToastItemProps {
  toast: {
    id: string;
    title: string;
    description: string;
    icon: string;
    xpReward: number;
  };
  onClose: () => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="pointer-events-auto bg-slate-900/95 border border-indigo-500/40 rounded-xl p-3.5 shadow-xl shadow-indigo-500/10 backdrop-blur-md flex items-center gap-3 animate-in slide-in-from-top-4 fade-in duration-200">
      <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
        <GameIcon name={toast.icon} className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-400">
          <Sparkles className="w-3 h-3" />
          <span>¡Logro Desbloqueado!</span>
        </div>
        <div className="font-semibold text-sm text-slate-100 truncate">{toast.title}</div>
        <div className="text-xs text-slate-400 truncate">{toast.description}</div>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <button
          onClick={onClose}
          className="text-slate-500 hover:text-slate-300 p-0.5"
          aria-label="Cerrar notificación"
        >
          <X className="w-3.5 h-3.5" />
        </button>
        <span className="text-xs font-bold text-amber-400 font-mono">+{toast.xpReward} XP</span>
      </div>
    </div>
  );
};
