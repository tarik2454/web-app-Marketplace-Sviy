import { getImageProps } from 'next/image';
import Link from 'next/link';
import headerMobile from '@/assets/images/logo/logo-header-mobile.png';
import footerMobile from '@/assets/images/logo/logo-footer-mobile.png';
import tablet from '@/assets/images/logo/logo-tablet.png';
import footerDesktop from '@/assets/images/logo/logo-footer-desktop.png';
import headerDesktop from '@/assets/images/logo/logo-header-desktop.png';

export default function Logo({ placement }: { placement: 'header' | 'footer' }) {
  const mobile = placement === 'header' ? headerMobile : footerMobile;
  const desktop = placement === 'header' ? headerDesktop : footerDesktop;
  const alt = 'Свій — на головну';
  const fallback = getImageProps({ src: mobile, alt }).props;
  return (
    <Link href="/" className={placement === 'footer' ? 'xl:ml-2 xl:mt-1' : undefined}>
      <picture>
        <source media="(min-width: 1440px)" width={desktop.width} height={desktop.height}
          srcSet={getImageProps({ src: desktop, alt }).props.srcSet} />
        <source media="(min-width: 768px)" width={tablet.width} height={tablet.height}
          srcSet={getImageProps({ src: tablet, alt }).props.srcSet} />
        <img {...fallback} alt={alt} />
      </picture>
    </Link>
  );
}
