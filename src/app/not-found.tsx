import type { Metadata } from 'next';

import Image from 'next/image';
import Link from 'next/link';

import { NotFoundFourIcon } from '@/assets/icons';
import cake from '@/assets/images/not-found/cake.png';
import Container from '@/components/common/Container';
import PageWrapper from '@/components/common/PageWrapper';
import Section from '@/components/common/Section';
import { ROUTES } from '@/constants/routes';

export const metadata: Metadata = {
  title: '404 — Сторінку не знайдено | Свій',
};

const sectionSpacing = [
  'pb-20 pt-11',
  'md:pb-[104px] md:pt-16 xl:pb-[98px] xl:pt-[50px]',
].join(' ');

const illustrationLayout = [
  'relative mx-auto flex h-[236px] max-w-[343px]',
  'items-center justify-between',
  'md:h-[340px] md:max-w-[542px]',
].join(' ');

const tiltedDigitClasses = [
  'w-[32%] origin-bottom',
  'motion-safe:animate-[not-found-tilt_150ms_ease-in-out_1s_forwards]',
  'md:w-[171px]',
].join(' ');

const homeLinkClasses = [
  'mx-auto flex h-[38px] w-fit items-center justify-center',
  'rounded-default bg-gradient-to-r from-amber-500 to-orange-300',
  'px-8 text-sm text-white shadow',
  'transition-colors hover:to-amber-500',
  'active:from-orange-300 active:to-orange-300',
  'xl:h-[50px] xl:text-base',
].join(' ');

export default function NotFound() {
  return (
    <PageWrapper breadcrumbCurrentPage="Сторінку не знайдено">
      <Section className={sectionSpacing}>
        <Container>
          <div className="mx-auto max-w-[624px] text-center">
            <style>{`
              @keyframes not-found-tilt {
                from {
                  transform: rotate(0deg);
                }
                to {
                  transform: rotate(-30deg);
                }
              }
            `}</style>
            <div className={illustrationLayout}>
              <NotFoundFourIcon className="w-[32%] md:w-[171px]" />
              <div className="w-[36%] md:w-[200px]">
                <Image
                  src={cake}
                  alt=""
                  sizes="(min-width: 768px) 200px, 126px"
                />
              </div>
              <div className={tiltedDigitClasses}>
                <NotFoundFourIcon className="w-full" />
              </div>
            </div>
            <h1 className="mb-3 text-xl text-blue-700 md:mb-4 xl:text-2xl">
              <span className="sr-only">404. </span>
              На жаль, сторінку, яку ви шукаєте, не знайдено.
            </h1>
            <p className="mb-6 text-sm/[20px] md:mb-8 md:text-base">
              Можливо, ви перейшли за застарілим посиланням або сторінка була
              переміщена. Щоб повернутися на головну сторінку, натисніть кнопку.
            </p>
            <Link href={ROUTES.HOME} className={homeLinkClasses}>
              На головну
            </Link>
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}
