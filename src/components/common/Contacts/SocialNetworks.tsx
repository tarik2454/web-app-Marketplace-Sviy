import { socialProfiles } from '@/constants/social-profiles';

export default function SocialNetworks({ styles = '' }: { styles?: string }) {
  return (
    <div className={'flex items-start gap-6 text-blue-700 ' + styles}>
      {socialProfiles.map(({ Icon, name, href }) => (
        <a
          key={name}
          href={href}
          aria-label={name}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}
