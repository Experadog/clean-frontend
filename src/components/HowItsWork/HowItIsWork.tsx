import React from "react";

export default function HowItIsWork() {
  return (
    <div className="container mx-auto">
      <div className="flex flex-col gap-3 items-center justify-center text-[#333333] my-10">
        <button className="rounded-[1000px] px-2 py-3 text-xs bg-[#F6F6F6]">
          вызовите убрку за считанные минуты
        </button>
        <h2 className="text-[32px] font-medium leading-[37.66px] text-[]">
          Как это работает?
        </h2>
        <p>Clean, лучший помощик для всех типов уборки.</p>
      </div>
      <div className="flex flex-row flex-wrap gap-5">
        <div className="flex px-5 py-5 flex-col items-center gap-3 w-[32%] h-[370px] tablet:w-full mobile:w-full bg-[#F6F6F6] rounded-3xl text-[#333333]">
          <h2 className="text-[32px] font-medium leading-[34px]">
            Поиск по уборке
          </h2>
          <p className="text-base">
            One place to start, manag- and scale your benefits globally
          </p>
        </div>
        <div className="flex px-5 py-5 flex-col items-center gap-3 w-[32%] h-[370px] tablet:w-full mobile:w-full bg-[#F6F6F6] rounded-3xl text-[#333333]">
          <h2 className="text-[32px] font-medium leading-[34px]">
            Лушие компании
          </h2>
          <p className="text-base">
            One place to start, manag- and scale your benefits globally
          </p>
        </div>
        <div className="flex px-5 py-5 flex-col items-center gap-3 w-[32%] h-[370px] tablet:w-full mobile:w-full bg-[#F6F6F6] rounded-3xl text-[#333333]">
          <h2 className="text-[32px] font-medium leading-[34px]">
            Нанять компанию
          </h2>
          <p className="text-base">
            One place to start, manag- and scale your benefits globally
          </p>
        </div>
      </div>
    </div>
  );
}
