'use client';

import { useState } from 'react';

import type { TRecordId } from '@/types/account-records';

export function useAccountRecordDetails(
  id: TRecordId,
  kind: 'purchase' | 'sale' | 'review'
) {
  const [isOpen, setIsOpen] = useState(false);

  return {
    isOpen,
    detailsId: `${kind}-details-${encodeURIComponent(String(id))}`,
    detailLabel: isOpen ? 'Згорнути' : 'Деталі',
    toggleDetails: () => setIsOpen((open) => !open),
  };
}
