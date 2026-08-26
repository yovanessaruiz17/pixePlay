import React from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4 space-y-6 animate-in fade-in duration-300">
      <div className="relative">
        <div className="w-24 h-24 rounded-3xl bg-indigo-600/15 border-2 border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-2xl">
          <Gamepad2 className="w-12 h-12" />
        </div>
        <div className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-mono font-extrabold text-xs">
          404
        </div>
      </div>

      <div className="space-y-2 max-w-md">
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-100">
          ¡Pantalla de Error: Nivel No Encontrado!
        </h1>
        <p className="text-sm text-slate-400">
          Parece que te has desviado del mapa de arcade. La ruta a la que intentas acceder no existe.
        </p>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Link to="/">
          <Button variant="primary" size="md" className="gap-2">
            <Home className="w-4 h-4" />
            <span>Volver al Inicio</span>
          </Button>
        </Link>
        <Link to="/games">
          <Button variant="secondary" size="md" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            <span>Explorar Juegos</span>
          </Button>
        </Link>
      </div>
    </div>
  );
};
