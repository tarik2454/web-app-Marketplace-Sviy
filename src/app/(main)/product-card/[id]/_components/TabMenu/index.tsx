'use client';

import { useState } from 'react';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import type { TProduct } from '@/types/marketplace';

import DescriptionList from './DescriptionList';
import Reviews from './Reviews';
import ServicesList from './ServicesList';
import tabMenuData from '../../_data/tab-menu-data';

export default function TabMenu({ product }: { product: TProduct }) {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabClick = (index: number) => {
    setActiveTab(index);
  };

  return (
    <Section className="pt-10 md:pt-10 xl:pt-[164px]">
      <Container>
        <div>
          <ul className="mb-6 flex gap-[2px] md:mb-10 xl:mb-12">
            {tabMenuData.map((item, index) => (
              <li key={index} className="relative bg-white text-center">
                <button
                  className={`after:none h-full w-full px-5 py-[6px] text-sm leading-[1.4] text-gray-600 transition-all after:h-[1px] after:w-full after:bg-gray-600 after:content-[''] md:px-6 md:text-xl md:leading-[1.6] ${
                    activeTab === index
                      ? 'bg-neutral-50 text-gray-900 after:block'
                      : ''
                  }`}
                  onClick={() => handleTabClick(index)}
                >
                  {item.title}
                </button>
              </li>
            ))}
          </ul>

          <div>
            {activeTab === 0 && <DescriptionList product={product} />}
            {activeTab === 1 && <Reviews />}
            {activeTab === 2 && <ServicesList />}
          </div>
        </div>
      </Container>
    </Section>
  );
}
