import { MailIcon } from '@/assets/icons';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import { socialProfiles } from '@/constants/social-profiles';

export default function ContactsInfo() {
  return (
    <Section className="pb-20 pt-8 md:pb-[104px] md:pt-16 xl:pb-[164px] xl:pt-[78px] xl:text-xl">
      <Container>
        <p className="mb-2">
          Повідомляємо, що електронна скринька працює в будні дні з 9.00 до
          18.00
        </p>
        <p className="mb-8 md:mb-10">
          З питань, пов’язаних із товарами, радимо вам звертатися безпосередньо
          до продавців.
        </p>
        <p className="mb-2">Не знайшли на сайті те, що шукали?</p>
        <p className="mb-5">Ви можете з нами зв’язатись:</p>
        <div className="flex flex-col gap-3 text-base">
          <a
            href="mailto:sviy@gmail.com"
            target="_blank"
            className="flex items-start gap-2"
          >
            <MailIcon className="shrink-0 text-blue-700" />
            sviy@gmail.com
          </a>
          {socialProfiles.map(({ Icon, name, href }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2"
            >
              <Icon className="shrink-0 text-blue-700" />
              <span className="min-w-0 break-words">{href}</span>
            </a>
          ))}
        </div>
      </Container>
    </Section>
  );
}
