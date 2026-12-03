import AboutUs from './AboutUs';
import HeroSection from './HeroSection';
import ProductsWeek from './ProductsWeek';
import Advertising from './Advertising';
import Novelties from './Novelties';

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
