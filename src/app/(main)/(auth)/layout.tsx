import Link from 'next/link';

import { CloseIcon } from '@/assets/icons';
import PageWrapper from '@/components/common/PageWrapper';
import styles from './auth-layout.module.css';

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={styles.authPage}>
      <PageWrapper colorSpotClassName="xl:-left-[353px] xl:-top-[378px]">
        {children}
      </PageWrapper>
      <Link
        aria-label="Закрити авторизацію і перейти на головну"
        className={styles.closeLink}
        href="/"
      >
        <CloseIcon />
      </Link>
    </div>
  );
}
