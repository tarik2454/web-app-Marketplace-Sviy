'use client';

import CartItems from '@/components/common/CartItems';
import { useBuyer } from '@/providers/BuyerProvider';
import { CURRENCY_SYMBOL } from '@/constants/marketplace';
import { formatMoney } from '@/utils/money';

export default function OrderListHeader() {
  const { itemCount, subtotal } = useBuyer();

  return (
    <section
      aria-labelledby="checkout-items-title"
      className="mb-10 rounded-default bg-white px-4 py-5 shadow-default"
      data-testid="checkout-items"
    >
      <h3 id="checkout-items-title" className="mb-6 text-xl md:text-2xl">
        Товари замовлення
      </h3>
      <CartItems variant="checkout" />
      <div className="mt-5 flex justify-between border-t border-neutral-400 pt-4 font-medium">
        <p>Разом за {itemCount} товар(и)</p>
        <p data-testid="checkout-subtotal">
          {formatMoney(subtotal)} {CURRENCY_SYMBOL}
        </p>
      </div>
    </section>
  );
}
