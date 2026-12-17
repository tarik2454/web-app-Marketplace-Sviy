import Image from 'next/image';

import batch_cooking_default from '@/assets/images/advertising/batch-cooking.png';
import delicious_food_default from '@/assets/images/advertising/delicious-food.png';
import logoMobile from '@/assets/images/advertising/sviy-promo-logo-mobile.svg?url';
import logoTablet from '@/assets/images/advertising/sviy-promo-logo-tablet.svg?url';
import logoDesktop from '@/assets/images/advertising/sviy-promo-logo.svg?url';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';

export default function Advertising({
  image1 = batch_cooking_default,
  image2 = delicious_food_default,
}) {
  return (
    <Section>
      <Container>
        <div className="grid gap-4 md:gap-6 xl:grid-cols-2">
          <div className="relative">
            <Image
              className="h-[202px] w-full rounded-default object-cover md:h-[372px]"
              src={image2}
              alt=""
              sizes="(min-width: 1440px) 628px, (min-width: 768px) 704px, 343px"
            />
            <div className="absolute inset-0 grid place-items-center">
              <picture className="grid max-w-full place-items-center rounded-default bg-white/40 p-5 shadow-[4px_4px_4px_rgba(60,60,60,0.12)] backdrop-blur">
                <source
                  media="(min-width: 1440px)"
                  srcSet={logoDesktop}
                  width={343}
                  height={119}
                />
                <source
                  media="(min-width: 768px)"
                  srcSet={logoTablet}
                  width={343}
                  height={119}
                />
                <Image
                  className="h-auto w-[185px] md:w-[343px]"
                  src={logoMobile}
                  width={185}
                  height={65}
                  alt="Свій"
                  unoptimized
                />
              </picture>
            </div>
          </div>
          <div className="relative">
            <Image
              className="h-[203px] w-full rounded-default object-cover md:h-[372px]"
              src={image1}
              alt=""
              sizes="(min-width: 1440px) 628px, (min-width: 768px) 704px, 343px"
            />
            <div className="absolute left-[21px] top-[50px] flex flex-col items-center gap-4 md:left-8 md:top-[91px] md:gap-5">
              <span className="font-lora text-[28px]/[36px] font-bold uppercase text-neutral-800 md:text-[52px]/[67px] md:max-xl:font-semibold">
                Тільки тут
              </span>
              <span className="text-center font-lato text-base/[26px] font-medium text-blue-700 md:text-[32px]/[51px]">
                Висока якість!
                <br />
                Найкраща ціна!
              </span>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
