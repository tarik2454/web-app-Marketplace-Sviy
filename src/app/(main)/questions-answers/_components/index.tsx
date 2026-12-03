import QuestionList from './QuestionList';
import PageWrapper from '@/components/common/PageWrapper';

export default function QuestionsAnswersPage() {
  return (
    <PageWrapper
      title="Питання і відповіді"
      breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]"
    >
      <QuestionList />
    </PageWrapper>
  );
}
