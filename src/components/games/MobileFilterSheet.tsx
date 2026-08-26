import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, X, Check, RotateCcw, Heart } from 'lucide-react';
import { GameCategory, DifficultyFilter, GameSortOption } from '../../types';
import { Button } from '../ui/Button';

interface MobileFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  category: GameCategory;
  difficulty: DifficultyFilter;
  isFavoriteOnly: boolean;
  sort: GameSortOption;
  onApply: (filters: {
    category: GameCategory;
    difficulty: DifficultyFilter;
    isFavoriteOnly: boolean;
    sort: GameSortOption;
  }) => void;
  onReset: () => void;
}

export const MobileFilterSheet: React.FC<MobileFilterSheetProps> = ({
  isOpen,
  onClose,
  category,
  difficulty,
  isFavoriteOnly,
  sort,
  onApply,
  onReset,
}) => {
  const [tempCategory, setTempCategory] = useState<GameCategory>(category);
  const [tempDifficulty, setTempDifficulty] = useState<DifficultyFilter>(difficulty);
  const [tempFavoriteOnly, setTempFavoriteOnly] = useState<boolean>(isFavoriteOnly);
  const [tempSort, setTempSort] = useState<GameSortOption>(sort);

  // Sync state whenever opened
  useEffect(() => {
    if (isOpen) {
      setTempCategory(category);
      setTempDifficulty(difficulty);
      setTempFavoriteOnly(isFavoriteOnly);
      setTempSort(sort);
    }
  }, [isOpen, category, difficulty, isFavoriteOnly, sort]);

  if (!isOpen) return null;

  const categories: { id: GameCategory; label: string }[] = [
    { id: 'all', label: 'Todos' },
    { id: 'arcade', label: 'Arcade' },
    { id: 'puzzle', label: 'Puzles' },
    { id: 'strategy', label: 'Estrategia' },
    { id: 'classics', label: 'Clásicos' },
    { id: 'action', label: 'Acción' },
  ];

  const difficulties: { id: DifficultyFilter; label: string; dots: string }[] = [
    { id: 'all', label: 'Todas', dots: '---' },
    { id: 'easy', label: 'Fácil', dots: '●○○' },
    { id: 'medium', label: 'Medio', dots: '●●○' },
    { id: 'hard', label: 'Difícil', dots: '●●●' },
  ];

  const sortOptions: { id: GameSortOption; label: string }[] = [
    { id: 'recommended', label: 'Recomendados' },
    { id: 'name_asc', label: 'Nombre (A-Z)' },
    { id: 'name_desc', label: 'Nombre (Z-A)' },
    { id: 'popular', label: 'Más Jugados' },
    { id: 'highscore', label: 'Mejor Puntuación' },
    { id: 'recent', label: 'Más Recientes' },
  ];

  const handleApply = () => {
    onApply({
      category: tempCategory,
      difficulty: tempDifficulty,
      isFavoriteOnly: tempFavoriteOnly,
      sort: tempSort,
    });
    onClose();
  };

  const handleReset = () => {
    setTempCategory('all');
    setTempDifficulty('all');
    setTempFavoriteOnly(false);
    setTempSort('recommended');
    onReset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal / Sheet Content */}
      <div
        className="relative z-10 w-full sm:max-w-md bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl space-y-6 max-h-[85vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Filtros de catálogo"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold font-display text-slate-100">
              Filtros y Orden
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            aria-label="Cerrar filtros"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Favorite toggle switch */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Favoritos
          </label>
          <button
            onClick={() => setTempFavoriteOnly(!tempFavoriteOnly)}
            className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
              tempFavoriteOnly
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <Heart className={`w-4 h-4 ${tempFavoriteOnly ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>Solo mis juegos favoritos</span>
            </div>
            <div
              className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                tempFavoriteOnly ? 'bg-rose-500 border-rose-400 text-white' : 'border-slate-700'
              }`}
            >
              {tempFavoriteOnly && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </button>
        </div>

        {/* Categories */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Categoría
          </label>
          <div className="grid grid-cols-3 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setTempCategory(cat.id)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-center ${
                  tempCategory === cat.id
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulties */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Dificultad
          </label>
          <div className="grid grid-cols-2 gap-2">
            {difficulties.map((diff) => (
              <button
                key={diff.id}
                onClick={() => setTempDifficulty(diff.id)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-between ${
                  tempDifficulty === diff.id
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{diff.label}</span>
                <span className="font-mono text-[10px] opacity-75">{diff.dots}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sorting options */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Ordenar Por
          </label>
          <div className="grid grid-cols-2 gap-2">
            {sortOptions.map((s) => (
              <button
                key={s.id}
                onClick={() => setTempSort(s.id)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-left truncate ${
                  tempSort === s.id
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
          <Button
            variant="outline"
            size="md"
            onClick={handleReset}
            className="flex-1 gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Limpiar</span>
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={handleApply}
            className="flex-1 gap-2"
          >
            <Check className="w-4 h-4" />
            <span>Aplicar Filtros</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
