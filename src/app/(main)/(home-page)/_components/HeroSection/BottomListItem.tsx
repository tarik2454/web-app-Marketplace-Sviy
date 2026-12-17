import React from 'react';

type TProps = {
  icon: React.ReactNode;
  title: string;
  text: string;
};

const BottomListItem = ({ icon, title, text }: TProps) => {
  return (
    <li className="flex min-h-[234px] flex-col items-center gap-4 rounded-default bg-white px-3 py-2.5 shadow-default md:min-h-[251px] md:px-12 md:py-6 xl:min-h-[168px] xl:flex-row xl:gap-6 xl:px-8">
      <div className="size-10 shrink-0 md:mb-4 md:size-[72px] xl:mb-0">
        {icon}
      </div>
      <div className="flex flex-col gap-4 xl:gap-5">
        <h3 className="text-center xl:text-start xl:text-[20px]">{title}</h3>
        <p className="text-center text-sm/[20px] xl:text-start xl:text-base">
          {text}
        </p>
      </div>
    </li>
  );
};

export default BottomListItem;
