export default function MarketingTextBlock() {
  return (
    <div>
      <p className="mb-8 md:text-xl xl:text-2xl">
        Реклама власних продуктів основний спосіб залучення уваги покупців до
        свого продукту.
      </p>
      <p className="pb-3 xl:text-xl">
        За допомогою реклами можна досягнути наступних цілей:
      </p>
      <ul className="mb-8 md:mb-10 xl:text-xl">
        <li className="grid grid-cols-[6px,auto] gap-2">
          <div className="before:mr-2 before:inline-block before:h-2 before:w-2 before:rounded-full before:bg-black" />
          <div> розширення клієнтської бази;</div>
        </li>
        <li className="grid grid-cols-[6px,auto] gap-2">
          <div className="before:mr-2 before:inline-block before:h-2 before:w-2 before:rounded-full before:bg-black" />
          <div> пошук нових клієнтів;</div>
        </li>
        <li className="grid grid-cols-[6px,auto] gap-2">
          <div className="before:mr-2 before:inline-block before:h-2 before:w-2 before:rounded-full before:bg-black" />
          <div>
            повернення клієнтів, які вже були на сайті, але не здійснили
            покупку;
          </div>
        </li>
        <li className="grid grid-cols-[6px,auto] gap-2">
          <div className="before:mr-2 before:inline-block before:h-2 before:w-2 before:rounded-full before:bg-black" />
          <div> стимулювання людей робити повторні покупки;</div>
        </li>
        <li className="grid grid-cols-[6px,auto] gap-2">
          <div className="before:mr-2 before:inline-block before:h-2 before:w-2 before:rounded-full before:bg-black" />
          <div> підвищення рівня упізнання;</div>
        </li>
        <li className="grid grid-cols-[6px,auto] gap-2">
          <div className="before:mr-2 before:inline-block before:h-2 before:w-2 before:rounded-full before:bg-black" />
          <div> регулярне зростання продажів;</div>
        </li>
        <li className="grid grid-cols-[6px,auto] gap-2">
          <div className="before:mr-2 before:inline-block before:h-2 before:w-2 before:rounded-full before:bg-black" />
          <div>
            допомогає користувачам побачити акцію або рекламну пропозицію, і
            купити пропонований товар.
          </div>
        </li>
      </ul>
    </div>
  );
}
