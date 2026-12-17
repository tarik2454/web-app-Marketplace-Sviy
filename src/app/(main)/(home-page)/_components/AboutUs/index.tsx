import Image from 'next/image';

import magnifier_desktop from '@/assets/images/about-us/magnifier/magnifier-desktop.png';
import magnifier_phone from '@/assets/images/about-us/magnifier/magnifier-phone.png';
import magnifier_tablet from '@/assets/images/about-us/magnifier/magnifier-tablet.png';
import map_desktop from '@/assets/images/about-us/map/map-desktop.png';
import map_phone from '@/assets/images/about-us/map/map-phone.png';
import map_tablet from '@/assets/images/about-us/map/map-tablet.png';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';

export default function AboutUs() {
  return (
    <Section className="py-20 md:py-[104px] xl:py-[164px]">
      <div className="relative">
        <Container>
          <div>
            <SectionTitle name="Хто ми?" />
            <p className="mb-5 text-base/8 text-neutral-800 md:mb-10 md:text-2xl">
              <span className="text-xl text-blue-700 md:text-2xl">Свій</span> -
              інноваційний торговий майданчик
            </p>

            <p className="mb-6 w-[164px] md:mb-8 md:w-[457px] md:text-xl xl:mb-6 xl:w-[737px]">
              <span className="text-blue-700">Ласкаво просимо</span> на наш
              унікальний маркетплейс локальних товарів!
            </p>

            <p className="mb-6 w-[164px] md:mb-8 md:w-[339px] md:text-xl xl:mb-6 xl:w-[737px]">
              <span className="text-blue-700">Ми</span> - команда ентузіастів,
              які вірять у силу спільноти та підтримку місцевих виробників
            </p>

            <p className="md:max-w-[704px] md:text-xl xl:max-w-[737px]">
              <span className="text-blue-700"> Наш маркетплейс</span> - це
              інтернет-платформа для місцевих продуктів харчування, де ми
              об`єднуємо виробників і споживачів. Тут вас чекають найсвіжіші та
              найсмачніші страви, вироблені нашими місцевими партнерами.
              Підтримуючи місцевих виробників, ми сприяємо розвитку нашої
              громади. Приєднуйтеся до нас, якщо ви цінуєте якість, унікальний
              смак та підтримку свого регіону. Ласкаво просимо в наш світ смаку
              та традицій!
            </p>

            <Image
              className="absolute right-0 top-[160px] md:hidden"
              src={map_phone}
              alt="map Ukraine"
            />
            <Image
              className="absolute right-0 top-[100px] hidden md:inline xl:hidden"
              src={map_tablet}
              alt="map Ukraine"
            />
            <Image
              className="absolute right-0 top-[140px] hidden xl:inline"
              src={map_desktop}
              alt="map Ukraine"
            />

            <Image
              className="z-1 absolute right-3 top-[170px] md:hidden"
              src={magnifier_phone}
              alt="magnifier"
            />
            <Image
              className="z-1 absolute right-[95px] top-[85px] hidden md:inline xl:hidden"
              src={magnifier_tablet}
              alt="magnifier"
            />
            <Image
              className="z-1 absolute right-[150px] top-[120px] hidden xl:inline"
              src={magnifier_desktop}
              alt="magnifier"
            />
          </div>
        </Container>
      </div>
    </Section>
  );
}
