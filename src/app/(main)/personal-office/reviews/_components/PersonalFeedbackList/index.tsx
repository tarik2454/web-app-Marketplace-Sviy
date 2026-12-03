import type { AccountReviewRecord } from '@/types/account-records';
import PersonalFeedbackItem from './PersonalFeedbackItem';

export default function PersonalFeedbackList({
  reviews,
  onDelete,
}: {
  reviews: AccountReviewRecord[];
  onDelete: (review: AccountReviewRecord) => Promise<void>;
}) {
  return (
    <ul className="flex flex-col gap-5">
      {reviews.map(review => (
        <PersonalFeedbackItem key={review.id} review={review} onDelete={onDelete} />
      ))}
    </ul>
  );
}
