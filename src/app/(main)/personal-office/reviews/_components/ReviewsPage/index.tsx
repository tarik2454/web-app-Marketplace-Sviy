import PersonalFeedback from '../PersonalFeedback';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function ReviewsPage() {
  return (
    <PersonalOfficeScreen
      title="Відгуки"
      breadcrumbClassName="xl:mb-[98px]"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <PersonalFeedback />
    </PersonalOfficeScreen>
  );
}
