import BlueBorderButton from '@/components/ui/Buttons/BlueBorderButton';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';

type TButtonProfileProps = {
  handleUpdateProfileButton?: () => void;
  handleDeleteProfileButton?: () => void;
};

export default function ButtonProfile({
  handleUpdateProfileButton,
  handleDeleteProfileButton,
}: TButtonProfileProps) {
  return (
    <div className="flex flex-col gap-6 text-nowrap sm:flex-row md:flex-row xl:flex-row">
      <OrangeButton
        onClick={handleUpdateProfileButton}
        type="submit"
        cssSettings="text-white md:max-w-[159px] xl:max-w-[167px]"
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
