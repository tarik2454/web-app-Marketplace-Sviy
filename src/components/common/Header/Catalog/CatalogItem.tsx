import Link from 'next/link';
import type { CatalogCategory } from '@/types/catalogue';

type CatalogItemProps = {
  category: CatalogCategory;
  onNavigate: () => void;
};

export default function CatalogItem({ category, onNavigate }: CatalogItemProps) {
  const link = (
    <Link href={'/catalogue?category=' + category.id} onClick={onNavigate}
      className="block rounded px-4 py-2 hover:bg-blue-100 focus-visible:bg-blue-100">
      {category.name}
    </Link>
  );

  if (!category.sub_categories.length) return <li>{link}</li>;
  return (
    <li>
      <details>
        <summary className="cursor-pointer rounded px-4 py-2 hover:bg-blue-100">{category.name}</summary>
        <ul className="ml-4 border-l border-blue-200">
          <li>{link}</li>
          {category.sub_categories.map(child => <CatalogItem key={child.id} category={child} onNavigate={onNavigate} />)}
        </ul>
      </details>
    </li>
  );
}
