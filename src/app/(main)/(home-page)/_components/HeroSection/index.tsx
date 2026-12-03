import ColorSpot from '@/components/ui/ColorSpot';
import {
  ArrowUpRightIcon,
  ChecklistIcon,
  CurvedArrowLeftIcon,
  CurvedArrowRightIcon,
  WheatIcon,
} from '@/assets/icons';
import BottomListItem from './BottomListItem';
import CommonRating from './CommonRating';
import Ellipse from './Ellipse';
import Response from './Response';
import Section from '@/components/common/Section';
import { getImageProps } from 'next/image';
import bg_hero from '@/assets/images/hero-section/bg-photo.png';
import bg_hero_tablet from '@/assets/images/hero-section/bg-photo-tablet.png';
import av_alina from '@/assets/images/hero-section/response/alina.jpg';
import av_tamara from '@/assets/images/hero-section/response/tamara.jpg';
import av_matvij from '@/assets/images/hero-section/response/matvij.jpg';
import Container from '@/components/common/Container';
import Link from 'next/link';

const HeroSection = () => {
  const desktop = getImageProps({ src: bg_hero_tablet, alt: '', sizes: '(min-width: 1440px) 767px, 492px' }).props;
  const mobile = getImageProps({ src: bg_hero, alt: '', sizes: '331px', loading: 'eager', fetchPriority: 'high' }).props;
  return (
    <Section className="overflow-x-clip pt-[80px] md:pt-[124px] xl:pt-[100px]">
      <Container>
        <div className="relative h-auto pt-[132px] pb-[170px] md:pb-[149px] xl:pt-[195px] xl:pb-[294px]">
          <picture className="absolute -z-[1] -right-4 top-[51px] w-[331px] md:right-0 md:top-[23px] md:w-[492px] xl:right-0 xl:-top-[31px] xl:w-[767px]">
            <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes={desktop.sizes} />
            <img {...mobile} alt="" className="h-auto w-full" />
          </picture>
          <Response
            text="Надійні продавці поруч з домом"
            uName="Тамара"
            avatar={av_tamara}
            styleSetting="z-[3] top-[473px] right-0 md:top-[444px] md:flex xl:flex xl:top-[618px] xl:right-[167px]"
          />
          <Response
            text="Відмінна якість"
            uName="Аліна"
            avatar={av_alina}
            styleSetting="hidden z-[3] top-[417px] right-[223px] md:flex md:top-[378px] md:right-[271px] xl:flex xl:top-[443px] xl:right-0"
          />
          <Response
            text="Лояльні ціни"
            uName="Матвій"
            avatar={av_matvij}
            styleSetting="hidden top-[40px] right-0 -z-[3] md:flex md:top-[26px] xl:flex xl:top-[220px] xl:z-[0]"
            reverse={'xl:flex-row-reverse'}
          />
          <CommonRating />
          <div className="w-fit">
            <Ellipse settings="bg-[#89C0ED] w-2.5 h-2.5 top-[62px] left-[35px] md:max-xl:hidden xl:w-2 xl:h-2 xl:block xl:bg-[#FFCC80] xl:top-[123px] xl:left-[331px]" />
            <Ellipse settings="bg-[#D3DADF] w-3 h-3 top-[16px] left-[292px] md:max-xl:hidden xl:w-4 xl:h-4 xl:block xl:bg-[#FFCC80] xl:top-[96px] xl:left-[696px]" />
            <Ellipse settings="bg-[#D3DADF] w-3 h-3 top-[16px] left-[295px] md:bg-[#FFDE9D] md:w-3.5 md:h-3.5 md:top-[132px] md:left-[708px] xl:w-3 xl:h-3 xl:bg-[#FFCC80] xl:top-[24px] xl:left-[1095px]" />
            <Ellipse settings="bg-[#F9E9CA] w-4 h-4 top-[92px] left-[179px] opacity-60 md:max-xl:hidden xl:w-5 xl:h-5 xl:block xl:bg-[#BBDEFB] xl:top-[44px] xl:left-[1233px]" />
            <Ellipse settings="bg-[#F9E9CA] w-4 h-[16px] top-[557px] left-[165px] md:bg-[#FFDE9D] md:w-3.5 md:h-3.5 md:top-[44px] md:left-[50px] xl:w-5 xl:h-5 xl:bg-[#BBDEFB] xl:top-[316px] xl:left-[604px]" />
            <Ellipse settings="bg-[#98CFFC] w-2 h-2 top-[522px] left-[44px] md:w-2.5 md:h-2.5 md:top-[78px] md:left-[446px] xl:w-5 xl:h-5 xl:bg-[#BBDEFB] xl:top-[661px] xl:left-[37px]" />
            <Ellipse settings="bg-[#98CFFC] w-2 h-2 top-[522px] left-[47px] md:h-3.5 md:w-3.5 md:top-[24px] md:left-[676px] xl:w-2 xl:h-2 xl:bg-[#FFCC80] xl:top-[593px] xl:left-[217px]" />
            <Ellipse settings="hidden bg-[#FFCC80] w-5 h-5 top-[649px] right-[27px] xl:block" />
            <ColorSpot />
            <span className="block text-orange-200 w-[65px] h-[15px] absolute top-[72px] left-[169px] md:top-[83px] md:left-[318px] md:w-[105px] md:h-[25px] xl:w-[160px] xl:h-[40px] xl:top-[116px] xl:left-[453px]">
              <CurvedArrowRightIcon />
            </span>
            <span className="block text-[#BBDEFB] w-[65px] h-[15px] absolute top-[497px] left-[107px] rotate-[15deg] md:w-[115px] md:h-[30px] md:top-[505px] md:left-[245px] md:rotate-[0deg] xl:w-[166px] xl:h-[55px] xl:top-[598px] xl:left-[358px]">
              <CurvedArrowLeftIcon />
            </span>
            <div className="px-3 py-4 rounded-[20px] w-[185px] bg-[#FFFFFF32] backdrop-blur-[3px] mb-8 md:w-[403px] md:bg-transparent md:backdrop-blur-[0px] md:p-0 md:mb-10 xl:w-[634px] xl:mb-14">
              <h1 className="text-[#103756] font-lora text-[40px] mb-4 font-semibold leading-[1.275] md:mb-8 md:text-[56px] md:leading-[1.28] xl:text-[88px] xl:leading-[1.2]">
                Купуй місцеве
              </h1>
              <p className="text-[#010031] font-lora text-sm font-normal leading-5 md:w-[343px] md:text-2xl md:leading-[38px] xl:w-full">
                Українська продукція від господинь у Львові
              </p>
            </div>
            <div className="flex flex-col items-start gap-5 md:gap-6 xl:flex-row">
              <Link href="/catalogue" className="custom-box-shadow inline-flex min-h-[38px] items-center justify-center rounded-default bg-primary-action from-amber-500 to-orange-300 px-8 text-sm leading-[18px] text-white md:min-h-[50px] md:text-base xl:min-h-[58px]">
                Обрати товар
              </Link>
              <Link href="/personal-office/new-ad" className="group flex min-h-10 items-center gap-3 rounded-full px-[18px] text-sm hover:bg-blue-200 md:min-h-[52px] md:text-base xl:min-h-[58px]">
                Продати товар
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-700 text-white transition-transform group-hover:rotate-[50deg]">
                  <ArrowUpRightIcon />
                </span>
              </Link>
            </div>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-4 font-normal xl:gap-6">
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
