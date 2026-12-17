import { ArrowUpRightIcon } from '@/assets/icons';

import type { TQuestion } from '../_types/question';

type TProps = {
  question: TQuestion;
  isOpen: boolean;
  toggleQuestion: (id: number) => void;
};
export default function QuestionsAnswersItem({
  question,
  isOpen,
  toggleQuestion,
}: TProps) {
  const { id, question: questionText, text, link } = question;

  return (
    <li className="rounded-default bg-white">
      <h3>
        <button
          type="button"
          className="group flex min-h-16 w-full items-center justify-between gap-3 rounded-default px-4 py-1.5 text-left hover:bg-blue-200 active:bg-blue-700 active:text-white md:min-h-[76px] md:text-xl"
          aria-expanded={isOpen}
          aria-controls={`answer-${id}`}
          onClick={() => toggleQuestion(id)}
        >
          {questionText}
          <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-blue-90 text-white">
            <ArrowUpRightIcon
              className={`size-8 transition-transform ${isOpen ? '-rotate-[18deg]' : 'rotate-[72deg]'}`}
            />
          </span>
        </button>
      </h3>
      <p
        id={`answer-${id}`}
        className={`${isOpen ? 'block' : 'hidden'} max-w-[938px] px-4 pb-5`}
      >
        {text}
        {link && (
          <a
            className="text-blue-900"
            href={link}
            target="_blank"
            rel="noreferrer"
          >
            тут.
          </a>
        )}
      </p>
    </li>
  );
}
