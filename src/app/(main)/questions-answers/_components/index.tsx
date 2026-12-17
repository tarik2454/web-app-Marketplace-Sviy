import PageWrapper from '@/components/common/PageWrapper';

import QuestionList from './QuestionList';

export default function QuestionsAnswersPage() {
  return (
    <PageWrapper
      title="Питання і відповіді"
      breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]"
      titleClassName="max-md:font-lato max-md:text-xl"
    >
      <QuestionList />
    </PageWrapper>
  );
}
