export default function UnavailableCartItems({
  productIds,
  onRemove,
  className,
}: {
  productIds: readonly number[];
  onRemove: (id: number) => void;
  className: string;
}) {
  return (
    <ul className={className}>
      {productIds.map((id) => (
        <li key={id} className="flex items-center justify-between gap-4">
          <span>Оголошення №{id}</span>
          <button
            type="button"
            className="text-red-700 underline"
            aria-label={`Видалити недоступний товар ${id}`}
            onClick={() => onRemove(id)}
          >
            Видалити
          </button>
        </li>
      ))}
    </ul>
  );
}
