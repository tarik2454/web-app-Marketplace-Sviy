'use client';

import { useRouter } from 'next/navigation';
import { twMerge } from 'tailwind-merge';

import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { CURRENCY_SYMBOL } from '@/constants/marketplace';
import { formatMoney } from '@/utils/money';

type Props = {
  stylesWrapper?: string;
  stylesDelivery?: string;
  stylesTotal?: string;
  stylesSumWrapper?: string;
  stylesSumText?: string;
  stylesSumNumber?: string;
  stylesPaymentWrapper?: string;
  stylesPaymentNumber?: string;
  totalPrice: number;
  itemsQuantity: number;
  mode: 'cart' | 'checkout';
  closeModal?: () => void;
  disabled?: boolean;
  isSubmitting?: boolean;
};

export default function OrderFinalPrice({
  stylesWrapper,
  stylesDelivery,
  stylesTotal,
  stylesSumWrapper,
  stylesSumText,
  stylesSumNumber,
  stylesPaymentWrapper,
  stylesPaymentNumber,
  totalPrice,
  itemsQuantity,
  mode,
  closeModal,
  disabled = false,
  isSubmitting = false,
}: Props) {
  const router = useRouter();
  const isCart = mode === 'cart';
  const handleButtonClick = () => {
    if (!isCart) return;
    router.push('/order-details');
    closeModal?.();
  };

  return (
    <aside
      className={twMerge(
        'h-fit rounded-default bg-white px-4 py-5 shadow-default xl:py-10',
        stylesWrapper
      )}
      aria-label="Підсумок замовлення"
    >
      <h2 className={twMerge('mb-5 text-xl text-gray-900 md:mb-8 md:text-2xl xl:font-lora xl:text-[32px] xl:leading-[1.3]', stylesTotal)}>
        Сума товарів
      </h2>

      <div className={twMerge('mb-4 flex justify-between md:mb-5', stylesSumWrapper)}>
        <p className={twMerge('text-sm leading-[1.4] xl:text-base', stylesSumText)}>
          Товари ({itemsQuantity} {itemsQuantity === 1 ? 'товар' : 'товарів'})
        </p>
        <p data-testid="order-total" className={twMerge('text-sm md:text-base', stylesSumNumber)}>
          {formatMoney(totalPrice)} {CURRENCY_SYMBOL}
        </p>
      </div>

      <div className={twMerge('mb-[17px] flex justify-between border-b border-gray-600 pb-4 md:mb-6 md:pb-6 xl:mb-8', stylesDelivery)}>
        <p className="text-sm leading-[1.4] xl:text-base">Вартість доставки</p>
        <p className="text-xs leading-[1.4] md:text-sm xl:text-base">
          за тарифами перевізників
        </p>
      </div>

      <div className={twMerge('mb-6 flex justify-between md:mb-10', stylesPaymentWrapper)}>
        <p>Сума за товари</p>
        <p data-testid="order-payable" className={twMerge('xl:text-xl', stylesPaymentNumber)}>
          {formatMoney(totalPrice)} {CURRENCY_SYMBOL}
        </p>
      </div>

      <OrangeButton
        cssSettings={`w-full py-3 text-white xl:py-4 ${isCart ? 'md:py-[10px]' : ''}`}
        onClick={handleButtonClick}
        type={isCart ? 'button' : 'submit'}
        disabled={disabled || isSubmitting}
      >
        {isSubmitting
          ? 'Надсилаємо замовлення…'
          : isCart
            ? 'Оформити замовлення'
            : 'Підтвердити замовлення'}
      </OrangeButton>
    </aside>
  );
}
