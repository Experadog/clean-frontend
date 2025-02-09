import React, { useState } from "react";
import StatusBadge from "./StatusBadge";
import Image from "next/image";
import Pagination from "./Pagination";

type TableProps = {
  data: {
    number: string;
    date: string;
    service: string;
    company: string;
    status: string;
    price: string;
  }[];
};

export default function Table({ data }: TableProps) {
  const [currentPage, setCurrentPage] = useState<number>(0);
  const itemsPerPage = 5; // Количество элементов на странице

  // Определяем начальный и конечный индекс
  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  // Получаем данные для текущей страницы
  const paginatedData = data.slice(startIndex, endIndex);

  return (
    <div className="p-4 bg-white rounded-xl shadow-md">
      {/* Search Bar */}
      <div className="mb-6 max-w-[420px] relative">
        <input
          type="text"
          placeholder="Поиск"
          className="w-full pl-[18px] py-[15px] border rounded-[10px] focus:outline-none bg-[#FAFAFA]"
        />
        <Image
          width={24}
          height={24}
          src={"/account_search_icon.svg"}
          alt={"search_icon"}
          className="absolute right-[13px] top-[15px]"
        />
      </div>
      <div className="space-y-5">
        {/* Header */}
        <div className="bg-[#2F80ED1A] rounded-xl py-5 px-3 flex gap-2 text-gray-700 font-medium text-sm overflow-x-auto overflow-hidden">
          <span className="text-[#000000] min-w-[110px]">Номер обр.</span>
          <span className="text-[#000000] min-w-[126px]">Дата / Время</span>
          <span className="text-[#000000] min-w-[143px]">Услуга</span>
          <span className="text-[#000000] min-w-[154px]">Компания</span>
          <span className="text-[#000000] min-w-[167px]">Статус</span>
          <span className="text-[#000000] min-w-[75px]">Цена</span>
          <span className="text-[#000000] min-w-[75px] text-center">
            Действие
          </span>
        </div>

        {/* Items */}
        {paginatedData.map((item, index) => (
          <div
            key={index}
            className="bg-[#FBFBFB] border border-[#EDEDED] rounded-xl p-3 flex gap-2 items-center cursor-pointer hover:shadow-md transition overflow-x-auto"
          >
            <div className="flex items-center gap-[2px] min-w-[110px]">
              <Image
                src="/chevron-left.svg"
                alt="chevron-left"
                width={24}
                height={24}
              />
              <span>{item.number}</span>
            </div>

            <div className="min-w-[126px]">
              <span className="block">{item.date}</span>
              <span className="text-xs text-[#7D7D7D]">ПН, 10:00 - 12:00</span>
            </div>

            <div className="min-w-[143px]">
              <span className="block text-sm text-[#7D7D7D]">
                Продолжит... 2,5ч
              </span>
              <span>{item.service}</span>
            </div>

            <div className="flex flex-col gap-1 min-w-[154px]">
              <span>{item.company}</span>
              <div className="flex items center gap-[2px]">
                <Image
                  src="/star_feedback_in.svg"
                  alt="star"
                  width={12}
                  height={12}
                />
                <span className="text-sm text-[#222222]">
                  4.90 · 366 отзывов
                </span>
              </div>
            </div>

            <div className="min-w-[167px]">
              <StatusBadge status={item.status} />
            </div>

            <div className="font-medium min-w-[75px]">{item.price} сом</div>
            <div className="text-center min-w-[75px]">
              <button className="font-extrabold text-[#757575]">...</button>
            </div>
          </div>
        ))}
      </div>
      <Pagination
        totalPages={Math.ceil(data.length / itemsPerPage)}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
