import { twMerge } from 'tailwind-merge';
import { CURRENCY_SYMBOL, UNIT_LABELS } from '@/constants/marketplace';

export default function Price({
  price,
  unit,
  stylesWrapper,
}: {
  price: number;
  unit: string;
  stylesWrapper?: string;
}) {
  const formattedPrice = new Intl.NumberFormat('uk-UA', {
    maximumFractionDigits: 2,
  }).format(price);
  const unitLabel = UNIT_LABELS[unit] ?? unit;

  return (
    <div
      className={twMerge(
        `font-lora md:font-lato xl:font-lora text-[32px] md:text-2xl xl:text-[32px] leading-[41px] md:leading-[1.6] xl:leading-[41px] text-blue-900`,
        stylesWrapper
      )}
    >
      {formattedPrice} {CURRENCY_SYMBOL}
      {unitLabel && <span className="ml-2 font-lato text-xl text-gray-600">/ {unitLabel}</span>}
    </div>
  );
}
