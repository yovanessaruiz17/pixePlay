import React, { useState } from 'react';
import { Search, SlidersHorizontal, X, Heart, Sparkles, RotateCcw } from 'lucide-react';
import { useGameFilters } from '../hooks/useGameFilters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { GameCard } from '../components/games/GameCard';
import { MobileFilterSheet } from '../components/games/MobileFilterSheet';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { GameCategory, DifficultyFilter, GameSortOption } from '../types';

export const Games: React.FC = () => {
  useDocumentTitle('Todos los Juegos');

  const {
    games,
    filteredCount,
    totalAvailable,
    category,
    difficulty,
    sort,
    search,
    isFavoriteOnly,
    activeFilterCount,
    setCategory,
    setDifficulty,
    setSort,
    setSearch,
    resetAllFilters,
  } = useGameFilters();

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const categories: { id: GameCategory; label: string }[] = [
    { id: 'all', label: 'Todos' },
    { id: 'favorites', label: 'Favoritos' },
    { id: 'arcade', label: 'Arcade' },
    { id: 'puzzle', label: 'Puzles' },
    { id: 'strategy', label: 'Estrategia' },
    { id: 'classics', label: 'Clásicos' },
    { id: 'action', label: 'Acción' },
  ];

  const difficulties: { id: DifficultyFilter; label: string }[] = [
    { id: 'all', label: 'Todas las Dificultades' },
    { id: 'easy', label: 'Fácil (●○○)' },
    { id: 'medium', label: 'Medio (●●○)' },
    { id: 'hard', label: 'Difícil (●●●)' },
  ];

  const sortOptions: { id: GameSortOption; label: string }[] = [
    { id: 'recommended', label: 'Recomendados' },
    { id: 'name_asc', label: 'Nombre: A - Z' },
    { id: 'name_desc', label: 'Nombre: Z - A' },
    { id: 'popular', label: 'Más Jugados' },
    { id: 'highscore', label: 'Mejor Puntuación' },
    { id: 'recent', label: 'Más Recientes' },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-100">
            Todos los Juegos
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Clásicos que siempre están listos para otra partida.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="primary" size="md" className="font-mono text-xs">
            {filteredCount} de {totalAvailable} juegos
          </Badge>
        </div>
      </div>

      {/* 2. Search & Controls Bar */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar juegos por nombre, descripción o etiquetas..."
              aria-label="Buscar juegos"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Filter Button (Visible on mobile screens) */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm font-semibold text-slate-300 hover:text-white relative cursor-pointer"
              aria-label="Abrir panel de filtros móviles"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filtros</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center -mr-1">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Desktop Difficulty Filter Dropdown */}
          <div className="hidden md:flex items-center gap-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyFilter)}
              aria-label="Filtrar por dificultad"
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              {difficulties.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Desktop Sort Dropdown */}
          <div className="hidden md:flex items-center gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as GameSortOption)}
              aria-label="Ordenar juegos por"
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              {sortOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3. Category Horizontal Pills (Desktop & Tablet) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const isActive =
              cat.id === 'favorites'
                ? isFavoriteOnly
                : !isFavoriteOnly && category === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-500'
                    : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat.id === 'favorites' && (
                  <Heart className={`w-3.5 h-3.5 ${isActive ? 'fill-white' : 'text-rose-400'}`} />
                )}
                <span>{cat.label}</span>
              </button>
            );
          })}

          {/* Reset Filters Chip if any active */}
          {activeFilterCount > 0 && (
            <button
              onClick={resetAllFilters}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-950 border border-slate-800 hover:border-slate-700 whitespace-nowrap cursor-pointer"
              title="Restablecer todos los filtros"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpiar ({activeFilterCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Active search/filter banner indication */}
      {search && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
          <span>
            Resultados de búsqueda para: <strong className="text-indigo-300">"{search}"</strong>
          </span>
          <button
            onClick={() => setSearch('')}
            className="text-xs font-semibold text-indigo-400 hover:underline"
          >
            Quitar búsqueda
          </button>
        </div>
      )}

      {/* 5. Games Grid */}
      {games.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <EmptyState
          title="Ups, no encontramos ese juego"
          description="No hay ningún juego que coincida con los filtros seleccionados o tu término de búsqueda."
          actionLabel="Ver todos los juegos"
          actionIcon={<RotateCcw className="w-4 h-4" />}
          onAction={resetAllFilters}
        />
      )}

      {/* 6. Mobile Filter Bottom Sheet Modal */}
      <MobileFilterSheet
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        category={category}
        difficulty={difficulty}
        isFavoriteOnly={isFavoriteOnly}
        sort={sort}
        onApply={(f) => {
          setCategory(f.isFavoriteOnly ? 'favorites' : f.category);
          setDifficulty(f.difficulty);
          setSort(f.sort);
        }}
        onReset={resetAllFilters}
      />
    </div>
  );
};
