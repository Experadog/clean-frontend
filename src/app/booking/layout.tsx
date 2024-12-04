import React from "react";

export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="container mx-auto">
      <div className="flex flex-col">
        <div>
          <p>Шаг 1. Выберите сведения об услуге.</p>
          <h2>Детали вашего бронирования</h2>
        </div>
        <div className="flex flex-row justify-between">
          <div className="bg-sky-700 rounded-[16px]">{children}</div>
          <div className="bg-sky-700 rounded-[16px]">companyData</div>
        </div>
      </div>
    </div>
  );
}
