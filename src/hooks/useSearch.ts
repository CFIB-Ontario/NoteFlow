import { useMemo } from 'react';
import Fuse from 'fuse.js';
import type { Note, Task, Page, SearchResult } from '../types';

interface UseSearchProps {
  notes: Note[];
  tasks: Task[];
  pages: Page[];
  query: string;
}

export function useSearch({ notes, tasks, pages, query }: UseSearchProps): SearchResult[] {
  const results = useMemo(() => {
    if (!query.trim()) return [];

    const notesFuse = new Fuse(notes, {
      keys: [
        { name: 'title', weight: 2 },
        { name: 'content', weight: 1 },
        { name: 'tags', weight: 1.5 },
      ],
      threshold: 0.3,
      includeScore: true,
      includeMatches: true,
      ignoreLocation: true,
    });

    const tasksFuse = new Fuse(tasks, {
      keys: [
        { name: 'title', weight: 2 },
        { name: 'description', weight: 1 },
        { name: 'tags', weight: 1.5 },
        { name: 'subtasks.title', weight: 0.8 },
      ],
      threshold: 0.3,
      includeScore: true,
      includeMatches: true,
      ignoreLocation: true,
    });

    const pagesFuse = new Fuse(pages, {
      keys: [
        { name: 'title', weight: 2 },
      ],
      threshold: 0.3,
      includeScore: true,
      includeMatches: true,
      ignoreLocation: true,
    });

    const noteResults: SearchResult[] = notesFuse.search(query).map(result => ({
      type: 'note' as const,
      item: result.item,
      matchedFields: result.matches?.map(m => m.key || '') || [],
      score: result.score || 0,
    }));

    const taskResults: SearchResult[] = tasksFuse.search(query).map(result => ({
      type: 'task' as const,
      item: result.item,
      matchedFields: result.matches?.map(m => m.key || '') || [],
      score: result.score || 0,
    }));

    const pageResults: SearchResult[] = pagesFuse.search(query).map(result => ({
      type: 'page' as const,
      item: result.item,
      matchedFields: result.matches?.map(m => m.key || '') || [],
      score: result.score || 0,
    }));

    return [...pageResults, ...noteResults, ...taskResults].sort((a, b) => a.score - b.score);
  }, [notes, tasks, pages, query]);

  return results;
}
