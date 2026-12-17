import React from 'react';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';

export default function DeliveryInfo() {
  return (
    <Section className="pt-0 text-base md:pb-0 md:pt-0 xl:pb-0 xl:pt-0 xl:text-xl">
      <Container>
        <SectionTitle name="Доставка" className="mb-5 md:mb-16 xl:mb-10" />
        <p className="mb-8">
          Кожне замовлення відправляється Вам безпосередньо виробником. Якщо ви
          замовляєте продукти у більш ніж одного продавця, ви отримаєте декілька
          доставок.
        </p>
        <div>
          <h4 className="mb-4 text-xl md:text-2xl xl:text-2xl">
            Способи доставки
          </h4>
          <ul className="!list-disc text-pretty pl-8">
            <li className="!list-disc">
              Самовивіз ( ви можете самостійно забрати своє замовлення в пункті
              видачі продавця);
            </li>
            <li className="!list-disc">
              Доставка на відділення Нової Пошти та Укрпошти (за тарифами
              перевізника, термін доставки залежить від роботи перевізника);
            </li>
            <li className="!list-disc">
              Кур&apos;єрська доставка додому (продавці співпрацюють з
              кур&apos;єрськими службами за тарифами перевізників).
            </li>
          </ul>
        </div>
      </Container>
    </Section>
  );
}
