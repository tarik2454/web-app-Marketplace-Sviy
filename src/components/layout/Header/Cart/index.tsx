import Modal from '@/components/ui/Modal';

import CartContents from './CartContents';

type TModalCartProps = {
  isModalOpen: boolean;
  closeModal: () => void;
};

export default function ModalCart({
  isModalOpen,
  closeModal,
}: TModalCartProps) {
  if (!isModalOpen) return null;

  return (
    <Modal
      stylesWrapper={`w-full max-w-none h-dvh px-4 py-6 md:bg-neutral-50 overflow-y-auto rounded-none
        md:max-w-[704px] md:max-h-[90%] md:h-auto md:m-auto md:py-5 md:px-4 md:rounded-default
        xl:max-w-[1280px] xl:p-[32px]`}
      stylesCloseButton="top-[30.5px] right-4 md:top-[25px] md:right-4 xl:top-[32px] xl:right-[32px]"
      ariaLabel="Кошик"
      isOpen={true}
      onClose={closeModal}
    >
      <CartContents closeModal={closeModal} />
    </Modal>
  );
}
