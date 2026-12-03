import FormPersonalData from './FormPersonalData';
import FormLoginPassword from './FormLoginPassword';

export default function ProfileForm() {
  return (
    <div className="flex flex-col gap-6 pb-8 pt-8 md:flex-row md:items-start md:gap-4 md:py-10 xl:gap-[132px] xl:py-0">
      <div className="w-full md:basis-1/2 md:max-w-[344px] xl:basis-[411px] xl:max-w-[411px] xl:shrink-0">
        <FormPersonalData />
      </div>
      <div className="w-full md:basis-1/2 xl:basis-[411px] xl:shrink-0">
        <FormLoginPassword />
      </div>
    </div>
  );
}
