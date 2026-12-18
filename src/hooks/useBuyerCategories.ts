'use client';

import { useEffect, useState } from 'react';

import { fetchBuyerCategories, type TBuyerCategory } from '@/server/categories';

type TBuyerCategoriesState = {
  categories: TBuyerCategory[];
  error: string | null;
};

export function useBuyerCategories(enabled = true) {
  const [state, setState] = useState<TBuyerCategoriesState>({
    categories: [],
    error: null,
  });

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    fetchBuyerCategories()
      .then((categories) => {
        if (active) setState({ categories, error: null });
      })
      .catch((error) => {
        if (!active) return;
        setState({
          categories: [],
          error:
            error instanceof Error
              ? error.message
              : 'Не вдалося завантажити категорії.',
        });
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  return state;
}
