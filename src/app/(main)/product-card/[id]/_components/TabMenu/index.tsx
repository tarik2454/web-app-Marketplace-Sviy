'use client';

import { useState } from 'react';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import tabMenuData from '../../_data/tab-menu-data';
import DescriptionList from './DescriptionList';
import Reviews from './Reviews';
import ServicesList from './ServicesList';
import type { Product } from '@/types/marketplace';

export default function TabMenu({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabClick = (index: number) => {
    setActiveTab(index);
  };

  return (
    <Section className="pt-10 md:pt-10 xl:pt-[164px]">
      <Container>
        <div>
          <ul className="flex gap-[2px] mb-6 xl:mb-12 md:mb-10">
            {tabMenuData.map((item, index) => (
              <li key={index} className={`text-center bg-white relative`}>
                <button
                  className={`w-full h-full px-5 py-[6px] text-sm leading-[1.4] text-gray-600 transition-all md:px-6 md:text-xl md:leading-[1.6]
                  after:content-[''] after:none after:w-full after:h-[1px] after:bg-gray-600 
                  ${
                    activeTab === index
                      ? 'text-gray-900 bg-neutral-50 after:block'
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
