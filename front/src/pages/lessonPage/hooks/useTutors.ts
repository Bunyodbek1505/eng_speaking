import { useState, useMemo } from 'react';
import { TUTORS, FILTER_TAGS, FILTER_LEVELS } from '../constants/tutors';

export function useTutors() {
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState<string>('All');
  const [activeLevel, setActiveLevel] = useState<string>('All Levels');
  const [showFilters, setShowFilters] = useState(false);

  const filteredTutors = useMemo(
    () =>
      TUTORS.filter((t) => {
        const q = search.toLowerCase();
        const matchSearch =
          t.name.toLowerCase().includes(q) || t.specialty.toLowerCase().includes(q);
        const matchTag = activeTag === 'All' || t.tags.includes(activeTag);
        const matchLevel = activeLevel === 'All Levels' || t.level === activeLevel;
        return matchSearch && matchTag && matchLevel;
      }),
    [search, activeTag, activeLevel],
  );

  const toggleFilters = () => setShowFilters((v) => !v);

  return {
    search,
    setSearch,
    activeTag,
    setActiveTag,
    activeLevel,
    setActiveLevel,
    showFilters,
    toggleFilters,
    filteredTutors,
    filterTags: FILTER_TAGS,
    filterLevels: FILTER_LEVELS,
  } as const;
}
