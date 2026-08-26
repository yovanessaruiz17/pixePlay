import { useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GAMES_REGISTRY } from '../data/games';
import { useGameStore } from '../store/gameStore';
import { GameItem, GameCategory, DifficultyFilter, GameSortOption } from '../types';

export function useGameFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favorites, getBestScore, getGamePlayCount, history } = useGameStore();

  // Read state from URL search params or fallback to store / defaults
  const currentCategory = (searchParams.get('category') as GameCategory) || 'all';
  const currentDifficulty = (searchParams.get('difficulty') as DifficultyFilter) || 'all';
  const currentSort = (searchParams.get('sort') as GameSortOption) || 'recommended';
  const currentSearch = searchParams.get('q') || '';
  const isFavoriteOnly = searchParams.get('favorite') === 'true' || currentCategory === 'favorites';

  const updateParams = useCallback(
    (newParams: Record<string, string | null>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(newParams).forEach(([key, val]) => {
            if (val === null || val === '' || val === 'all' || val === 'recommended') {
              next.delete(key);
            } else {
              next.set(key, val);
            }
          });
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setCategory = useCallback(
    (cat: GameCategory) => {
      if (cat === 'favorites') {
        updateParams({ category: null, favorite: 'true' });
      } else {
        updateParams({ category: cat === 'all' ? null : cat, favorite: null });
      }
    },
    [updateParams]
  );

  const setDifficulty = useCallback(
    (diff: DifficultyFilter) => {
      updateParams({ difficulty: diff === 'all' ? null : diff });
    },
    [updateParams]
  );

  const setSort = useCallback(
    (sort: GameSortOption) => {
      updateParams({ sort: sort === 'recommended' ? null : sort });
    },
    [updateParams]
  );

  const setSearch = useCallback(
    (q: string) => {
      updateParams({ q: q.trim() ? q : null });
    },
    [updateParams]
  );

  const resetAllFilters = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  // Calculate active filter count (excluding default values)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (currentCategory !== 'all') count++;
    if (currentDifficulty !== 'all') count++;
    if (isFavoriteOnly) count++;
    if (currentSort !== 'recommended') count++;
    if (currentSearch.trim()) count++;
    return count;
  }, [currentCategory, currentDifficulty, isFavoriteOnly, currentSort, currentSearch]);

  // Filtered & Sorted game list
  const filteredGames = useMemo(() => {
    return GAMES_REGISTRY.filter((game) => {
      // Favorite filter
      if (isFavoriteOnly && !favorites.includes(game.id)) {
        return false;
      }

      // Category filter
      if (currentCategory !== 'all' && currentCategory !== 'favorites') {
        if (game.category !== currentCategory) {
          return false;
        }
      }

      // Difficulty filter
      if (currentDifficulty !== 'all') {
        if (game.difficulty !== currentDifficulty) {
          return false;
        }
      }

      // Search query filter (matches name, description, tags, category)
      if (currentSearch.trim()) {
        const q = currentSearch.toLowerCase();
        const matchesName = game.name.toLowerCase().includes(q);
        const matchesDesc = (game.description || '').toLowerCase().includes(q);
        const matchesShort = (game.shortDescription || '').toLowerCase().includes(q);
        const matchesCat = game.category.toLowerCase().includes(q);
        const matchesTags = (game.tags || []).some((t) => t.toLowerCase().includes(q));

        if (!matchesName && !matchesDesc && !matchesShort && !matchesCat && !matchesTags) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      switch (currentSort) {
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        case 'popular':
          return getGamePlayCount(b.id) - getGamePlayCount(a.id);
        case 'highscore':
          return getBestScore(b.id) - getBestScore(a.id);
        case 'recent': {
          const aIndex = history.findIndex((h) => h.gameId === a.id);
          const bIndex = history.findIndex((h) => h.gameId === b.id);
          const aRecent = aIndex === -1 ? 999 : aIndex;
          const bRecent = bIndex === -1 ? 999 : bIndex;
          return aRecent - bRecent;
        }
        case 'recommended':
        default:
          return (b.recommended ? 1 : 0) - (a.recommended ? 1 : 0) || a.releaseOrder - b.releaseOrder;
      }
    });
  }, [
    isFavoriteOnly,
    favorites,
    currentCategory,
    currentDifficulty,
    currentSearch,
    currentSort,
    getGamePlayCount,
    getBestScore,
    history,
  ]);

  return {
    games: filteredGames,
    totalAvailable: GAMES_REGISTRY.length,
    filteredCount: filteredGames.length,
    category: currentCategory,
    difficulty: currentDifficulty,
    sort: currentSort,
    search: currentSearch,
    isFavoriteOnly,
    activeFilterCount,
    setCategory,
    setDifficulty,
    setSort,
    setSearch,
    resetAllFilters,
  };
}
