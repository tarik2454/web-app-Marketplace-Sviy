const PERSONAL_OFFICE = '/personal-office';

export const ROUTES = {
  HOME: '/',
  ABOUT_US: '/about-us',
  CATALOGUE: '/catalogue',
  CATALOGUE_SELLER: '/catalogue-seller',
  CONTACTS: '/contacts',
  DELIVERY: '/delivery',
  FAVORITES: '/favorites',
  MARKETING: '/marketing',
  ORDER_DETAILS: '/order-details',
  PRODUCT_CARD: '/product-card',
  QUESTIONS_ANSWERS: '/questions-answers',
  SIGN_IN: '/signin',
  SIGN_UP: '/signup',
  FORGOT_PASSWORD: '/signin-forgot',
  RECOVER_PASSWORD: '/recover-password',
  PERSONAL_OFFICE,
  PROFILE: `${PERSONAL_OFFICE}/profile`,
  MY_ADS: `${PERSONAL_OFFICE}/my-ads`,
  MY_PURCHASES: `${PERSONAL_OFFICE}/my-purchases`,
  MY_SALES: `${PERSONAL_OFFICE}/my-sales`,
  NEW_AD: `${PERSONAL_OFFICE}/new-ad`,
  REVIEWS: `${PERSONAL_OFFICE}/reviews`,
  SELECTED: `${PERSONAL_OFFICE}/selected`,
  TEST: '/test',
  TEST_USER_REDUX: '/test-user-redux',
  NOT_FOUND_TEST: '/not-found',
} as const;

export function getProductCardPath(id: number) {
  return `${ROUTES.PRODUCT_CARD}/${id}`;
}

export function getCatalogueCategoryPath(categoryId: number) {
  return `${ROUTES.CATALOGUE}?category=${categoryId}`;
}
