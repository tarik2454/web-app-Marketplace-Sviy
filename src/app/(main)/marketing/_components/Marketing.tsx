'use client';

import Section from '@/components/common/Section';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import Container from '@/components/common/Container';
import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import OrderAd from './OrderAd';
import MarketingTextBlock from './MarketingTextBlock';

export default function Marketing() {
  const [showModal, setShowModal] = useState(false);

  const handleOrderAdClick = () => {
    setShowModal(true);
  };

  return (
    <Section className="pt-[84px] mb-20 md:pt-[78px] md:mb-[104px] xl:pt-[138px] xl:mb-[164px]">
      <Container>
        <MarketingTextBlock />
        <OrangeButton
          onClick={handleOrderAdClick}
          cssSettings="md:py-[10px] md:text-sm md:leading-[18px] xl:py-4 xl:text-base xl:leading-[25.6px]"
        >
          <span className="text-white text-sm xl:text-base">
            Замовити рекламу
          </span>
        </OrangeButton>
        {showModal && (
          <Modal
            stylesWrapper="sm:h-screen sm:pt-[28px] sm:rounded-none md:rounded-default md:h-auto xl:rounded-default xl:h-auto"
            stylesCloseButton="sm:top-8 sm:right-6"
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
