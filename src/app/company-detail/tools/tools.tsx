import React from "react";

export default function Tools({ tools }: { tools: [] | undefined }) {
  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="service">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold leading-[32px]">
            Оборудование
          </h2>
          <button className="flex mobile:hidden border border-black-600 rounded-[100px] px-3 py-2">
            Посмотреть все
          </button>
        </div>
        <div className=" flex flex-wrap flex-row mt-5 mb-5 gap-5">
          {tools?.map((item) => {
            return (
              <button
                className="bg-gray-600 mr-4 rounded-[100px] px-3 py-2 text-base text-black-100"
                key={item}
              >
                {item}
              </button>
            );
          })}
        </div>
        <button className="w-full hidden mobile:flex justify-center border border-black-600 rounded-[100px] px-3 py-2">
          Посмотреть все
        </button>
      </div>
    </div>
  );
}
