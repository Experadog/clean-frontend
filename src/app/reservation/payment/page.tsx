"use client";
import { PaymentEnum } from "@/app/types";
import { useMutation } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { addPaymentApi } from "../api/api";

export default function Payment() {
  const [reservationId, setReservationId] = useState<string | null>(null);
  useEffect(() => {
    const data = localStorage.getItem("reservationId");
    setReservationId(data);
  }, []);
  const [payment, setPayment] = useState<PaymentEnum | undefined>();
  const [acceptance, setAcceptance] = useState<boolean>(false);
  const [agreement, setAgreement] = useState<boolean>(false);

  const PAYMENT_LIST = [
    {
      payment: PaymentEnum.in_cash,
      name: "Наличные",
    },
    {
      payment: PaymentEnum.bank_card,
      name: "Картой/Онлайн",
    },
  ];

  const { mutate } = useMutation({
    mutationFn: () =>
      addPaymentApi(Number(reservationId), {
        payment_method: payment,
        acceptance: acceptance,
        agreement: agreement,
      }),
  });

  const onHandlerPayment = (value: PaymentEnum) => {
    setPayment(value);
  };

  useEffect(() => {
    if (payment && acceptance && agreement) {
      mutate();
    }
  }, [payment, acceptance, agreement]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
        <p className="text-sm font-[#1B1C1F]">Шаг 4. Способ оплаты</p>
        <h2 className="text-2xl text-[#1B1C1F] font-semibold">
          Выберите способ оплаты
        </h2>
      </div>
      <div className="bg-sky-700 rounded-[16px] p-[32px]">
        <p className="font-normal text-[#767E8C] leading-[18px]">
          Вы можете зполнить этии поля стобы специалнисты были в поном готво или
          же можете пропустить эти вопросы
        </p>
      </div>
      <div className="flex flex-row gap-6">
        {PAYMENT_LIST.map((item, key) => {
          return (
            <div
              key={key}
              onClick={() => onHandlerPayment(item.payment)}
              className={`border ${
                payment === item.payment
                  ? "border-[#0056CD] text-[#0056CD]"
                  : "border-[#9A9A9A] text-[#000000]"
              }  relative cursor-pointer rounded-2xl basis-1/2 py-[60px]`}
            >
              <input
                className="absolute top-[15.5px] left-[15.5px]"
                type="radio"
                onChange={() => onHandlerPayment(item.payment)}
                checked={payment == item.payment}
              />
              <p className="text-center">{item.name}</p>
            </div>
          );
        })}
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flew-row gap-2">
          <input
            onChange={(e) => setAcceptance(e.target.checked)}
            type="checkbox"
            className="p-[1px] h-[18px] w-[18px]"
          />
          <p className="text-[#767E8C] text-base text-normal">
            Оформляя заказ согласен с договором публичной оферты и с политикой
            приватности{" "}
          </p>
        </div>
        <div className="flex flew-row gap-2">
          <input
            onChange={(e) => setAgreement(e.target.checked)}
            type="checkbox"
            className="p-[1px] h-[18px] w-[18px]"
          />
          <p className="text-[#767E8C] text-base text-normal">
            Даю согласие нга обработку моих персональныз данных{" "}
          </p>
        </div>
      </div>
    </div>
  );
}
