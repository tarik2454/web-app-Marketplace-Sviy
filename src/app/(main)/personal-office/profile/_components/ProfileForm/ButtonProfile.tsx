import { refreshThunk } from '@/stores/auth/operations';
import { useAppDispatch } from '@/hooks/useAppStore';
import BlueBorderButton from '@/components/ui/Buttons/BlueBorderButton';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { useEffect } from 'react';

type ButtonProfileProps = {
  handleUpdateProfileButton?: () => void;
  handleDeleteProfileButton?: () => void;
};

export default function ButtonProfile({
  handleUpdateProfileButton,
  handleDeleteProfileButton,
}: ButtonProfileProps) {
  return (
    <div className="flex flex-col gap-4 text-nowrap sm:flex-row md:gap-6 xl:flex-row">
      <OrangeButton
        onClick={handleUpdateProfileButton}
        type="submit"
        cssSettings="text-white md:h-[38px] md:py-0 md:max-w-[159px] xl:h-[58px] xl:py-0 xl:max-w-[167px]"
      >
        Зберегти дані
      </OrangeButton>
      <BlueBorderButton
        onClick={handleDeleteProfileButton}
        type="button"
        cssSettings="md:max-w-[163px] xl:max-w-[201px]"
      >
        Видалити профіль
      </BlueBorderButton>
    </div>
  );
}
