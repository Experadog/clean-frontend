"use client";
import React, { useState } from "react";
import Icon from "@/components/UI/icon/icon";

type AddressType = {
  id: number;
  city: number;
  address: string;
  house_number: number;
  number_of_apartments: number | null;
  entrance_number: number | null;
  floor: number | null;
  intercom_code: string | null;
  is_default: boolean;
  additional_information: string;
  contact_person: string;
};

type AddressCardProps = {
  addressData: AddressType[];
};

export const AddressCard: React.FC<AddressCardProps> = ({ addressData }) => {
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);

  return (
    <>
      {addressData.map((addr) => (
        <div
          key={addr.id}
          className={`border ${
            selectedAddress === addr.id ? "border-[#0162DD]" : "border-gray-300"
          } p-4 rounded-xl bg-white flex flex-col items-end gap-5 w-full tablet:w-[350px]`}
        >
          <div className="flex items-start gap-4 border-b border-1 pb-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="address"
                checked={selectedAddress === addr.id}
                onChange={() => setSelectedAddress(addr.id)}
                className="mt-1 h-5 w-5 text-[#0162DD] focus:ring-[#0162DD]"
              />
              <div className="flex flex-col gap-3">
                <p className="font-medium">{addr.address}</p>
                <p>
                  Дом {addr.house_number}, Кв:№{addr.number_of_apartments}
                </p>
                <p>Контактное лицо - {addr.contact_person ?? "Нет данных"}</p>
                <p>
                  Номер телефона -
                  <span className="font-semibold">
                    {addr.entrance_number ? addr.entrance_number : "Нет номера"}
                  </span>
                </p>
              </div>
            </label>
            <div className="flex gap-3">
              <div>
                <Icon
                  style="cursor-pointer"
                  icon="/edit_icon.svg"
                  width={24}
                  height={24}
                />
              </div>
              <div>
                <Icon
                  style="cursor-pointer"
                  icon="/delete_icon_addr.svg"
                  width={24}
                  height={24}
                />
              </div>
            </div>
          </div>
          <button className="text-[#0162DD] border border-[#0162DD] hover:text-white hover:bg-[#0162DD] px-[30px] py-[12px] rounded-full transition duration-300 min-w-[190px] whitespace-nowrap text-[14px] font-semibold max-w-[230px]">
            Оформить Заказ
          </button>
        </div>
      ))} 
      {/* Модальное окно */}
      {/* {isModalOpen && (
        <AddressModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          address={editingAddress}
          onAddressUpdate={onAddressUpdate}
        />
      )} */}
    </>
  );
};
