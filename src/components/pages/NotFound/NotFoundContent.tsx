import Image from 'next/image';
import Link from 'next/link';

import { NotFoundFourIcon } from '@/assets/icons';
import cake from '@/assets/images/not-found/cake.png';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';

export default function NotFoundContent() {
  return (
    <Section className="pb-20 pt-11 md:pb-[104px] md:pt-16 xl:pb-[98px] xl:pt-[50px]">
      <Container>
        <div className="mx-auto max-w-[624px] text-center">
          <div
            aria-hidden="true"
            className="relative mx-auto aspect-[343/236] w-full max-w-[343px] md:aspect-[542/340] md:max-w-[542px]"
          >
            <NotFoundFourIcon className="absolute -left-[3.5%] top-[16%] w-[34.5%] md:-left-[3.2%] md:top-[17.7%] md:w-[31.6%]" />
            <NotFoundFourIcon className="absolute left-[54.2%] top-[20.5%] w-[34.5%] -rotate-[31.8deg] md:left-[57.7%] md:top-[19.4%] md:w-[31.6%]" />
            <Image
              src={cake}
              alt=""
              sizes="(min-width: 768px) 203px, (min-width: 375px) 126px, 36vw"
              className="absolute left-[28.5%] top-[21.6%] w-[36.7%] md:left-[29.9%] md:top-[14.2%] md:w-[37.5%]"
            />
          </div>

          <h1 className="text-xl text-blue-700 xl:text-2xl">
            <span className="sr-only">404. </span>
            На жаль, сторінку, яку ви шукаєте, не знайдено.
          </h1>
          <p className="mt-3 text-sm leading-5 md:mt-4 md:text-base md:leading-[26px]">
            Можливо, ви перейшли за застарілим посиланням або сторінка була
            переміщена. Щоб повернутися на головну сторінку, натисніть кнопку.
          </p>
          <Link
            href="/"
            className="custom-box-shadow mt-6 inline-flex items-center justify-center min-h-[38px] min-w-[141px] rounded-default bg-primary-action from-amber-500 from-[5%] to-orange-300 to-[95%] px-8 py-2.5 text-sm leading-[18px] text-white hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 md:mt-8 xl:min-w-[147px] xl:py-3 xl:text-base"
          >
            На головну
          </Link>
        </div>
      </Container>
    </Section>
  );
}
