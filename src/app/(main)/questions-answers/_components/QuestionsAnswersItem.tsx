import ArrowButton from '@/components/ui/Buttons/ArrowButton';
import type { Question } from '../_constants/questions';

type Props = {
  question: Question;
  isOpen: boolean;
  toggleQuestion: (id: number) => void;
};
export default function QuestionsAnswersItem({
  question,
  isOpen,
  toggleQuestion,
}: Props) {
  const { id, question: questionText, text, link } = question;

  return (
    <li className="max-w-[1062px] bg-white pl-4 rounded-[20px] group group-hover:rotate-[50deg]  hover:bg-blue-200 active:bg-blue-700 active:text-white">
      <div className="flex justify-between">
        <h3 className="text-neutral-800 flex items-center md:text-xl">
          {questionText}
        </h3>
        <ArrowButton
          svgCssSettings="w-[52px] h-[52px] xl:w-[52px] xl:h-[52px]"
          cssSettings="py-[6px] pr-4"
          aria-label={questionText}
          aria-expanded={isOpen}
          aria-controls={`answer-${id}`}
          onClick={() => toggleQuestion(id)}
        />
      </div>
      <p
        id={`answer-${id}`}
        className={`${
          isOpen ? 'block' : 'hidden'
        } max-w-[260px] md:max-w-[620px] xl:max-w-[938px] mb-5`}
      >
        {text}
        {link && <a className="text-blue-900" href={link} target="_blank" rel="noreferrer">тут.</a>}
      </p>
    </li>
  );
}
