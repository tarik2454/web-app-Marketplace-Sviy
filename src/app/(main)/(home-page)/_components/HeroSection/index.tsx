import Link from 'next/link';

import {
  ArrowUpRightIcon,
  ChecklistIcon,
  CurvedArrowLeftIcon,
  CurvedArrowRightIcon,
  WheatIcon,
} from '@/assets/icons';
import heroMobile from '@/assets/images/hero-section/bg-photo-retina.webp';
import heroWide from '@/assets/images/hero-section/bg-photo-tablet-retina.webp';
import av_alina from '@/assets/images/hero-section/response/alina.jpg';
import av_matvij from '@/assets/images/hero-section/response/matvij.jpg';
import av_tamara from '@/assets/images/hero-section/response/tamara.jpg';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import ColorSpot from '@/components/ui/ColorSpot';
import { ROUTES } from '@/constants/routes';

import BottomListItem from './BottomListItem';
import CommonRating from './CommonRating';
import Ellipse from './Ellipse';
import Response from './Response';

const HeroSection = () => {
  return (
    <Section className="relative overflow-x-clip pt-20 md:pt-[95px] xl:pt-[100px]">
      <ColorSpot home />
      <Container>
        <div className="relative min-h-[622px] pt-[132px] md:min-h-[655px] md:pt-[161px] xl:min-h-[779px] xl:pt-[195px]">
          <picture className="absolute -right-4 top-[138px] -z-[1] w-[314px] md:right-0 md:top-[61px] md:w-[436px] xl:right-[50px] xl:top-[114px] xl:w-[588px]">
            <source
              media="(min-width: 768px)"
              srcSet={heroWide.src}
              width={heroWide.width}
              height={heroWide.height}
            />
            <img
              src={heroMobile.src}
              width={heroMobile.width}
              height={heroMobile.height}
              alt=""
              fetchPriority="high"
              className="h-auto w-full"
            />
          </picture>
          <Response
            text="Надійні продавці поруч з домом"
            uName="Тамара"
            avatar={av_tamara}
            styleSetting="z-[3] top-[473px] right-0 md:top-[473px] md:flex xl:top-[618px] xl:right-[167px]"
          />
          <Response
            text="Відмінна якість"
            uName="Аліна"
            avatar={av_alina}
            styleSetting="hidden z-[3] top-[407px] right-[271px] md:flex xl:top-[443px] xl:right-0"
          />
          <Response
            text="Лояльні ціни"
            uName="Матвій"
            avatar={av_matvij}
            styleSetting="hidden top-[55px] right-0 md:flex xl:top-[220px]"
            reverse="xl:flex-row-reverse"
          />
          <CommonRating />
          <div className="w-fit">
            <Ellipse settings="bg-[#89C0ED] w-2.5 h-2.5 top-[62px] left-[35px] md:max-xl:hidden xl:w-2 xl:h-2 xl:block xl:bg-[#FFCC80] xl:top-[123px] xl:left-[331px]" />
            <Ellipse settings="bg-[#D3DADF] w-3 h-3 top-[16px] left-[292px] md:max-xl:hidden xl:w-4 xl:h-4 xl:block xl:bg-[#FFCC80] xl:top-[96px] xl:left-[696px]" />
            <Ellipse settings="bg-[#D3DADF] w-3 h-3 top-[16px] left-[295px] md:bg-[#FFDE9D] md:w-3.5 md:h-3.5 md:top-[156px] md:left-[740px] xl:w-3 xl:h-3 xl:bg-[#FFCC80] xl:top-[24px] xl:left-[1095px]" />
            <Ellipse settings="bg-[#F9E9CA] w-4 h-4 top-[92px] left-[179px] opacity-60 md:max-xl:hidden xl:w-5 xl:h-5 xl:block xl:bg-[#BBDEFB] xl:top-[44px] xl:left-[1233px]" />
            <Ellipse settings="bg-[#F9E9CA] w-4 h-[16px] top-[557px] left-[165px] md:bg-[#FFDE9D] md:w-3.5 md:h-3.5 md:top-[44px] md:left-[50px] xl:w-5 xl:h-5 xl:bg-[#BBDEFB] xl:top-[316px] xl:left-[604px]" />
            <Ellipse settings="bg-[#98CFFC] w-2 h-2 top-[522px] left-[44px] md:w-2.5 md:h-2.5 md:top-[102px] md:left-[446px] xl:w-5 xl:h-5 xl:bg-[#BBDEFB] xl:top-[661px] xl:left-[37px]" />
            <Ellipse settings="bg-[#98CFFC] w-2 h-2 top-[522px] left-[47px] md:h-3.5 md:w-3.5 md:top-[24px] md:left-[676px] xl:w-2 xl:h-2 xl:bg-[#FFCC80] xl:top-[593px] xl:left-[217px]" />
            <Ellipse settings="hidden bg-[#FFCC80] w-5 h-5 top-[649px] right-[27px] xl:block" />
            <span className="absolute left-[169px] top-[72px] block h-[15px] w-[65px] text-orange-200 md:left-[318px] md:top-[83px] md:h-[25px] md:w-[105px] xl:left-[453px] xl:top-[116px] xl:h-[40px] xl:w-[160px]">
              <CurvedArrowRightIcon />
            </span>
            <span className="absolute left-[107px] top-[497px] block h-[15px] w-[65px] rotate-[15deg] text-[#BBDEFB] md:left-[245px] md:top-[505px] md:h-[30px] md:w-[115px] md:rotate-[0deg] xl:left-[358px] xl:top-[598px] xl:h-[55px] xl:w-[166px]">
              <CurvedArrowLeftIcon />
            </span>
            <div className="mb-8 w-[185px] rounded-default bg-white/20 px-3 py-4 backdrop-blur-[3px] md:mb-10 md:w-[403px] md:bg-transparent md:p-0 md:backdrop-blur-none xl:mb-14 xl:w-[634px]">
              <h1 className="mb-4 font-lora text-[40px]/[51px] font-semibold text-[#103756] md:mb-8 md:text-[56px]/[72px] xl:text-[88px]/[106px]">
                Купуй місцеве
              </h1>
              <p className="font-lora text-sm/[20px] text-[#010031] md:w-[343px] md:text-2xl xl:w-full">
                Українська продукція від господинь у Львові
              </p>
            </div>
            <div className="flex flex-col items-start gap-5 xl:flex-row xl:gap-6">
              <Link
                href={ROUTES.CATALOGUE}
                className="flex h-[38px] items-center justify-center rounded-default bg-gradient-to-r from-amber-500 to-orange-300 px-8 text-sm text-white shadow transition-colors hover:to-amber-500 active:from-orange-300 active:to-orange-300 md:h-[50px] md:text-base xl:h-[58px]"
              >
                Обрати товар
              </Link>
              <Link
                href={ROUTES.NEW_AD}
                className="group flex h-10 items-center gap-3 rounded-full px-3 text-sm transition-colors hover:bg-blue-200 active:bg-blue-700 active:text-white md:h-14 md:px-[18px] md:text-base xl:h-[58px]"
              >
                Продати товар
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-700 text-white transition-all group-hover:rotate-[50deg] group-active:bg-white group-active:text-blue-700 xl:h-[34px] xl:w-[34px]">
                  <ArrowUpRightIcon />
                </span>
              </Link>
            </div>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-4 xl:gap-6">
          <BottomListItem
            icon={<WheatIcon />}
            title="Українськи вироби"
            text="Тут вас чекають найсвіжіші та найсмачніші страви, вироблені
                нашими місцевими майстрами."
          />
          <BottomListItem
            icon={<ChecklistIcon />}
            title="Широкий вибір"
            text="Ми пишаємося широким вибором страв, які представлені місцевими
                виробниками."
          />
        </ul>
      </Container>
    </Section>
  );
};

export default HeroSection;
