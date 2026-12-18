'use client';

import { useRouter } from 'next/navigation';

import { twMerge } from 'tailwind-merge';

import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { CURRENCY_SYMBOL } from '@/constants/marketplace';
import { ROUTES } from '@/constants/routes';
import { formatMoney } from '@/utils/money';

type TProps = {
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

const productCountRules = new Intl.PluralRules('uk-UA');
const productCountLabels: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'товар',
  few: 'товари',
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
}: TProps) {
  const router = useRouter();
  const isCart = mode === 'cart';
  const productCountLabel =
    productCountLabels[productCountRules.select(itemsQuantity)] ?? 'товарів';
  const handleButtonClick = () => {
    if (!isCart) return;
    router.push(ROUTES.ORDER_DETAILS);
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
      <h2
        className={twMerge(
          'mb-5 text-xl text-gray-900 md:mb-8 md:text-2xl xl:font-lora xl:text-[32px] xl:leading-[1.3]',
          stylesTotal
        )}
      >
        {isCart ? 'Разом' : 'Сума товарів'}
      </h2>

      <div
        className={twMerge(
          'mb-4 flex justify-between md:mb-5',
          stylesSumWrapper
        )}
      >
        <p
          className={twMerge(
            'text-sm leading-[1.4] xl:text-base',
            stylesSumText
          )}
        >
          {isCart && (
            <>
              <span className="md:hidden">
                {itemsQuantity} {productCountLabel} на суму
              </span>
              <span className="hidden md:inline">Сума</span>
            </>
          )}
          {!isCart && (
            <>
              Товари ({itemsQuantity} {productCountLabel})
            </>
          )}
        </p>
        <p
          data-testid="order-total"
          className={twMerge('text-sm md:text-base', stylesSumNumber)}
        >
          {formatMoney(totalPrice)} {CURRENCY_SYMBOL}
        </p>
      </div>

      <div
        className={twMerge(
          'mb-[17px] flex justify-between border-b border-gray-600 pb-4 md:mb-6 md:pb-6 xl:mb-8',
          stylesDelivery
        )}
      >
        <p className="text-sm leading-[1.4] xl:text-base">Вартість доставки</p>
        <p className="text-xs leading-[1.4] md:text-sm xl:text-base">
          за тарифами перевізників
        </p>
      </div>

      <div
        className={twMerge(
          'mb-6 flex justify-between md:mb-10',
          stylesPaymentWrapper
        )}
      >
        {isCart && (
          <p className="text-sm leading-[23px] md:text-base md:leading-[26px] xl:text-sm xl:leading-[23px]">
            До сплати
          </p>
        )}
        {!isCart && <p>Сума за товари</p>}
        <p
          data-testid="order-payable"
          className={twMerge('xl:text-xl', stylesPaymentNumber)}
        >
          {formatMoney(totalPrice)} {CURRENCY_SYMBOL}
        </p>
      </div>

      <OrangeButton
        cssSettings={
          isCart
            ? 'h-[50px] w-full max-w-[236px] px-4 py-0 md:h-10 md:max-w-[134px] md:py-0 xl:h-[58px] xl:max-w-[236px] xl:py-0'
            : 'h-[50px] w-full max-w-[256px] xl:h-[58px]'
        }
        onClick={handleButtonClick}
        type={isCart ? 'button' : 'submit'}
        disabled={disabled || isSubmitting}
      >
        {isSubmitting && 'Надсилаємо замовлення…'}
        {!isSubmitting && !isCart && 'Підтвердити замовлення'}
        {!isSubmitting && isCart && (
          <>
            <span className="md:hidden xl:inline">Оформити замовлення</span>
            <span className="hidden md:inline xl:hidden">Оформити</span>
          </>
        )}
      </OrangeButton>
    </aside>
  );
}
