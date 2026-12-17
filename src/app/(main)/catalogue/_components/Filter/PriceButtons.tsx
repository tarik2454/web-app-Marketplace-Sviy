'use client';

import { useState } from 'react';

import OrangeButton from '@/components/ui/Buttons/OrangeButton';

type TProps = {
  initialMinPrice: string;
  initialMaxPrice: string;
  onApply: (minPrice: string, maxPrice: string) => void;
};

export default function PriceButtons({
  initialMinPrice,
  initialMaxPrice,
  onApply,
}: TProps) {
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);

  return (
    <div className="flex flex-col gap-4">
      <span>Ціна</span>
      <div className="flex gap-5 xl:gap-1">
        <input
          className="max-w-[100px] rounded-default border-2 px-4 py-3 outline-none placeholder:text-black"
          type="number"
          placeholder="Від"
          min={0}
          step={0.01}
          aria-label="Мінімальна ціна"
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
        />
        <input
          className="max-w-[100px] rounded-default border-2 px-4 py-3 outline-none placeholder:text-black"
          type="number"
          placeholder="До"
          min={0}
          step={0.01}
          aria-label="Максимальна ціна"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
        />
        <OrangeButton
          cssSettings="!px-5 !py-3 text-white"
          onClick={() => onApply(minPrice, maxPrice)}
        >
          Ок
        </OrangeButton>
      </div>
    </div>
  );
}
