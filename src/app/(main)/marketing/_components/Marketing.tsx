'use client';

import { useState } from 'react';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import Modal from '@/components/ui/Modal';

import MarketingTextBlock from './MarketingTextBlock';
import OrderAd from './OrderAd';

export default function Marketing() {
  const [showModal, setShowModal] = useState(false);

  const handleOrderAdClick = () => {
    setShowModal(true);
  };

  return (
    <Section className="pb-20 pt-8 md:pb-[104px] md:pt-16 xl:pb-[164px] xl:pt-[78px]">
      <Container>
        <MarketingTextBlock />
        <OrangeButton
          onClick={handleOrderAdClick}
          cssSettings="h-[38px] py-0 md:py-0 xl:h-[58px] xl:py-0"
        >
          Замовити рекламу
        </OrangeButton>
        {showModal && (
          <Modal
            stylesWrapper="h-dvh w-full max-w-none rounded-none pt-6 md:h-auto md:max-w-[530px] md:rounded-default md:pb-6 md:pl-[47px] md:pr-[60px] md:pt-[60px] xl:pb-[60px]"
            stylesCloseButton="top-9 md:right-6 md:top-6"
            ariaLabel="Замовити рекламу"
            isOpen={showModal}
            onClose={() => setShowModal(false)}
          >
            <OrderAd closeModal={() => setShowModal(false)} />
          </Modal>
        )}
      </Container>
    </Section>
  );
}
