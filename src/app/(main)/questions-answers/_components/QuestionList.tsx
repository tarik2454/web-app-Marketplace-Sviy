'use client';
import Container from '@/components/common/Container';
import { questions } from '../_constants/questions';
import Section from '@/components/common/Section';
import { useState } from 'react';
import QuestionsAnswersItem from './QuestionsAnswersItem';

export default function QuestionList() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);

  function toggleQuestion(id: number) {
    setOpenQuestion(current => current === id ? null : id);
  }

  return (
    <Section className="pt-[32px] pb-16 md:pt-[64px] md:pb-[104px] xl:pt-[88px] xl:pb-[164px]">
      <Container>
        <ul className="flex flex-col gap-4 md:gap-5 xl:pl-[109px]">
          {questions.map(q => (
            <QuestionsAnswersItem
              key={q.id}
              question={q}
              isOpen={openQuestion === q.id}
              toggleQuestion={toggleQuestion}
            />
          ))}
        </ul>
      </Container>
    </Section>
  );
}
