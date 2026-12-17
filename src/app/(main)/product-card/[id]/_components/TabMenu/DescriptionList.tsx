import type { TProduct } from '@/types/marketplace';

export default function DescriptionList({ product }: { product: TProduct }) {
  return (
    <div className="max-w-4xl text-sm leading-[1.6] md:text-base">
      <h2 className="mb-3 text-lg font-medium text-blue-900">Опис товару</h2>
      <p className="whitespace-pre-line">
        {product.description || 'Продавець не додав опис до цього оголошення.'}
      </p>
      {product.location && (
        <p className="mt-4">
          <span className="font-medium">Місце розташування: </span>
          {product.location}
        </p>
      )}
      {product.unit && (
        <p className="mt-2">
          <span className="font-medium">Одиниця продажу: </span>
          {product.unit}
        </p>
      )}
    </div>
  );
}
