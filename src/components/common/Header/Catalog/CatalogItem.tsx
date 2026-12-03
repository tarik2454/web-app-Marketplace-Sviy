import Link from 'next/link';
import type { CatalogCategory } from '@/types/catalogue';

type CatalogItemProps = {
  category: CatalogCategory;
  onNavigate: () => void;
  parentId?: number;
  depth?: number;
};

export default function CatalogItem({ category, onNavigate, parentId, depth = 0 }: CatalogItemProps) {
  const link = (
    <Link href={'/catalogue?category=' + category.id} onClick={onNavigate}
      className="block rounded px-4 py-2.5 hover:bg-blue-100 focus-visible:bg-blue-100">
      {category.name}
    </Link>
  );

  if (!category.sub_categories.length) return <li>{link}</li>;
  return (
    <li>
      <details name={`catalog-${parentId ?? 'root'}`}>
        <summary className="cursor-pointer rounded px-4 py-2.5 hover:bg-blue-100">{category.name}</summary>
        <ul className={`ml-4 border-l border-blue-200 ${depth < 2 ? 'md:absolute md:left-full md:top-0 md:ml-0 md:w-full' : ''}`}>
          <li>{link}</li>
          {category.sub_categories.map(child => <CatalogItem key={child.id} category={child} parentId={category.id} depth={depth + 1} onNavigate={onNavigate} />)}
        </ul>
      </details>
    </li>
  );
}
