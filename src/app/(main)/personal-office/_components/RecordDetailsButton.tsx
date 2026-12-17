import { ChevronDownIcon, ChevronUpIcon } from '@/assets/icons';
import type { useAccountRecordDetails } from '@/hooks/useAccountRecordDetails';

type TProps = {
  details: ReturnType<typeof useAccountRecordDetails>;
  shrink?: boolean;
};

export default function RecordDetailsButton({
  details,
  shrink = true,
}: TProps) {
  const { isOpen, detailsId, detailLabel, toggleDetails } = details;

  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={detailsId}
      aria-label={detailLabel}
      onClick={toggleDetails}
      className={`flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700 ${shrink ? 'shrink-0' : ''}`}
    >
      {isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
    </button>
  );
}
