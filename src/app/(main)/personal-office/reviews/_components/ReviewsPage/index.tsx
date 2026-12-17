import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

import PersonalFeedback from '../PersonalFeedback';

export function ReviewsPage() {
  return (
    <PersonalOfficeScreen
      title="Відгуки"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <PersonalFeedback />
    </PersonalOfficeScreen>
  );
}
