import { StarIcon } from '@/assets/icons';

export default function ReviewRating({
  rating,
  className,
}: {
  rating: number;
  className: string;
}) {
  return (
    <ul className={className} aria-label={`Оцінка ${rating} з 5`}>
      {Array.from({ length: rating }, (_, index) => (
        <li key={index} className="h-[18px] w-[18px]">
          <StarIcon width={18} height={18} className="text-orange-500" />
        </li>
      ))}
    </ul>
  );
}
