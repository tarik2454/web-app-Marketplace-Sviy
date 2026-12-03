'use client';

import Container from '@/components/common/Container';
import Link from 'next/link';
import Section from '@/components/common/Section';
import { NotFoundFourIcon } from '@/assets/icons';
import Image from 'next/image';
import cake from '@/assets/images/not-found/cake.png';
import { useEffect, useState } from 'react';

export default function NotFoundContent() {
  const [rotate, setRotate] = useState('rotate-0');

  useEffect(() => {
    const timer = window.setTimeout(() => setRotate('rotate-[-30deg]'), 1000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Section className="pt-11 pb-20 md:pt-16 md:pb-[103px] xl:pt-15 xl:pb-[98px]">
      <Container>
        <div className="text-center mx-auto">
          <div className="flex mx-auto items-center relative max-w-[343px] h-[216px] md:max-w-[542px] md:h-[234px]">
            <NotFoundFourIcon className="w-[100px] md:w-[170px]" />
            <div className="max-w-[126px] md:max-w-[200px]">
              <Image
                src={cake}
                alt=""
                sizes="(min-width: 768px) 200px, 126px"
              />
            </div>
            <div
              className={`${rotate} transition-transform ease-in-out origin-bottom`}
            >
              <NotFoundFourIcon className="w-[100px] md:w-[170px]" />
            </div>
          </div>
          <h1 className="text-blue-700 text-xl mb-4 xl:text-2xl">
            <span className="sr-only">404. </span>
            На жаль, сторінку, яку ви шукаєте, не знайдено.
          </h1>
          <p className="text-sm mb-8 md:text-base">
            Можливо, ви перейшли за застарілим посиланням або сторінка була
            переміщена. Щоб повернутися на головну сторінку, натисніть кнопку.
          </p>
          <Link
            href="/"
            className="mx-auto flex w-fit items-center justify-center rounded-[20px] bg-gradient-to-r from-amber-500 to-orange-300 px-[32px] py-[10px] font-medium text-white shadow transition-all hover:from-amber-500 hover:to-amber-500 active:from-orange-300 active:to-orange-300 md:py-3 md:leading-[1.6] xl:py-[16px]"
          >
            На головну
          </Link>
        </div>
      </Container>
    </Section>
  );
}
