import Link from 'next/link';
import { notFound } from 'next/navigation';

import Container from '@/components/common/Container';
import { ROUTES } from '@/constants/routes';

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <div className="pt-[150px]">
      <Container>
        <div className="flex flex-col">
          <Link href={ROUTES.HOME}>- main</Link>
          <Link href={ROUTES.CATALOGUE}>- catalogue</Link>
          <Link href={ROUTES.CATALOGUE_SELLER}>- catalogue-seller</Link>
          <Link href={ROUTES.ORDER_DETAILS}>- order-details</Link>
          <Link href={ROUTES.PRODUCT_CARD}>- product-card</Link>
          <Link href={ROUTES.FAVORITES}>- favorites</Link>
          <Link href={ROUTES.RECOVER_PASSWORD}>- recover-password</Link>
          <Link href={ROUTES.SIGN_IN}>- signin</Link>
          <Link href={ROUTES.FORGOT_PASSWORD}>- signin-forgot</Link>
          <Link href={ROUTES.SIGN_UP}>- signup</Link>
          <Link href={ROUTES.ABOUT_US}>- about-us</Link>
          <Link href={ROUTES.CONTACTS}>- contacts</Link>
          <Link href={ROUTES.DELIVERY}>- delivery</Link>
          <Link href={ROUTES.QUESTIONS_ANSWERS}>- questions-answers</Link>
          <Link href={ROUTES.NOT_FOUND_TEST}>- not-found</Link>

          <ul>
            personal-office
            <li>
              <Link href={ROUTES.PROFILE}>- profile</Link>
              <Link href={ROUTES.MY_ADS}>- my-ads</Link>
              <Link href={ROUTES.MY_PURCHASES}>- my-purchases</Link>
              <Link href={ROUTES.MY_SALES}>- my-sales</Link>
              <Link href={ROUTES.REVIEWS}>- reviews</Link>
              <Link href={ROUTES.SELECTED}>- selected</Link>
            </li>
          </ul>
        </div>
      </Container>
    </div>
  );
}
