import React from 'react';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';

export default function PayInfo() {
  return (
    <Section className="py-20 md:pb-[104px] md:pt-16 xl:pb-[164px] xl:pt-[88px] xl:text-xl">
      <Container>
        <SectionTitle name="Оплата" className="mb-5 md:mb-10 xl:mb-10" />
        <p className="mb-5 md:mb-8">
          В нашому маркетплейсі, продавець визначає доступні способи оплати
          замовлення. Ви можете обрати найбільш зручний для вас варіант при
          оформленні покупки:
        </p>
        <ul className="!list-disc text-pretty pl-8">
          <li className="!list-disc">
            Оплата при отриманні: оплатіть готівкою при самовивозі з точки
            видачі продавця або у відділенні кур&apos;єрської служби.
          </li>
          <li className="!list-disc">
            Оплата на картку продавця: здійсніть прямий банківський переказ на
            картку продавця згідно з наданими реквізитами.
          </li>
        </ul>
      </Container>
    </Section>
  );
}
