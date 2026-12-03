import React from 'react';

type Props = {
  icon: React.ReactNode;
  title: string;
  text: string;
};

const BottomListItem = ({ icon, title, text }: Props) => {
  return (
    <li className="flex min-h-[234px] flex-col items-center justify-center gap-4 rounded-default bg-white px-3 py-2.5 shadow-default md:min-h-[251px] md:px-12 md:py-6 xl:min-h-[168px] xl:flex-row xl:gap-6 xl:px-12 xl:py-8">
      <div className="size-10 shrink-0 [&>svg]:size-full md:size-[72px]">
        {icon}
      </div>
      <div className="flex flex-col gap-3 xl:gap-5">
        <h3 className="text-center xl:text-start xl:text-[20px]">{title}</h3>
        <p className="text-center text-sm leading-5 md:text-xs xl:text-start xl:text-base">
          {text}
        </p>
      </div>
    </li>
  );
};

export default BottomListItem;
