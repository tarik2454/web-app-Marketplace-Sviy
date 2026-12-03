import QuestionList from './QuestionList';
import PageWrapper from '@/components/common/PageWrapper';

export default function QuestionsAnswersPage() {
  return (
    <PageWrapper
      title="Питання і відповіді"
      breadcrumbClassName="mt-4 mb-11 md:mb-[38px] xl:mb-[98px]"
      titleClassName="text-xl leading-[32px] md:text-[32px] md:leading-[1.28] xl:text-[40px] xl:leading-[1.28]"
    >
      <QuestionList />
    </PageWrapper>
  );
}
