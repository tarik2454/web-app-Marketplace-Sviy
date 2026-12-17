import AboutUs from './AboutUs';
import Advertising from './Advertising';
import HeroSection from './HeroSection';
import Novelties from './Novelties';
import ProductsWeek from './ProductsWeek';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProductsWeek />
      <Advertising />
      <Novelties />
      <AboutUs />
    </>
  );
}
