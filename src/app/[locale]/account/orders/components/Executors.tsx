export const Executors = () => {
  return (
    <div className="flex justify-center mobile:justify-start items-center flex-col gap-6 p-[200px] mobile:px-3 mobile:pt-[100px] mobile:pb-[100px] mobile:gap-3">
      <h3 className="text-3xl mobile:text-2xl font-medium text-center">
        Исполнители еще не назначены
      </h3>
      <p className="text-xl mobile:text-base font-normal text-center">
        Пожалуйста подождите пока менеджер компании назначит исполнителей на
        заказ! Если у вас есть вопросы свяжитесь с нами
      </p>
      <button className="bg-[#0094EE] px-6 py-4 rounded-[48px] text-white transition duration-200 hover:scale-105 active:scale-90">
        +996777666677
      </button>
    </div>
  );
};
