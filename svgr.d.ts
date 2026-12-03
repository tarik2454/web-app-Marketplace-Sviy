declare module '*.svg' {
  import type { FC, SVGProps } from 'react';

  const Component: FC<SVGProps<SVGSVGElement>>;
  export default Component;
}

declare module '*.svg?url' {
  const url: string;
  export default url;
}
