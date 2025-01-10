import Modal from "@/components/UI/Modal/Modal";
import Icon from "@/components/UI/icon/icon";
import { formatToCustomString } from "@/utls";
import { Link } from "@/i18n/routing";
import React from "react";

type ModalOrder = {
  isVisible: boolean;
  setIsVisible: (val: boolean) => void;
  dateTimeOfCleaning: string;
};

export default function ModalOrder({
  isVisible,
  setIsVisible,
  dateTimeOfCleaning,
}: ModalOrder) {
  return (
    <Modal isVisible={isVisible} setIsVisible={setIsVisible}>
      <div className="flex flex-col items-center text-center py-16">
        <Icon width={154} height={148} icon="/order_icon.svg"></Icon>
        <h2 className="text-[#1B1C1F] pt-6 font-semibold text-[28px] text-center">
          Ваш заказ успешно оформлен
        </h2>
        <p className="text-[#0162DD] text-2xl font-semibold pt-6 pb-[6px]">
          {formatToCustomString(dateTimeOfCleaning)}
        </p>
        <div className="w-9/12">
          <p className="text-base text-[#767E8C] mx-10">
            Перенести и отменить уборку можно в течении 3-4 часов после
            оформления
          </p>
          <p className="text-base text-[#434343] mx-10 font-medium py-6">
            За день до заказа вы получите уведомление с напоминанием
          </p>
        </div>
        <Link
          href={`/account/appeal`}
          className="bg-[#0162DD] text-base font-medium rounded-[188px] text-white py-[19px] px-[53.5px]"
        >
          Перейти к заказу
        </Link>
      </div>
    </Modal>
  );
}
