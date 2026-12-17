'use client';
import { useState } from 'react';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';

import QuestionsAnswersItem from './QuestionsAnswersItem';
import { questions } from '../_constants/questions';

export default function QuestionList() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);

  function toggleQuestion(id: number) {
    setOpenQuestion((current) => (current === id ? null : id));
  }

  return (
    <Section className="pb-20 pt-8 md:pb-[104px] md:pt-16 xl:pb-[164px] xl:pt-[88px]">
      <Container>
        <ul className="mx-auto flex max-w-[1062px] flex-col gap-4 md:gap-5">
          {questions.map((q) => (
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
