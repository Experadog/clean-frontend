"use client";
import React, { useState } from "react";
import Icon from "@/components/UI/icon/icon";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAddress } from "../api/api";

export type User = {
  id: number;
  first_name: string;
  last_name: string;
  avatar: string | null;
  phone: string;
  email: string;
  username: string;
  role: string;
  telegram: string | null;
  company_id: number | null;
  employee_id: number | null;
};

export type AddressCard = {
  id: number;
  city: number;
  address: string;
  house_number: string;
  number_of_apartments: number | null;
  entrance_number: number | null;
  floor: number | null;
  intercom_code: string | null;
  additional_information: string;
  contact_name: string;
  contact_relation: string;
  contact_phone: string;
};

type AddressType = {
  results: AddressCard[];
};

export const AddressCard = ({
  addresses,
  user,
  onEdit,
}: {
  addresses: AddressType;
  user: User;
  onEdit: (addressId: number) => void;
}) => {
  const queryClient = useQueryClient();
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);

  // Удаление адреса
  const deleteMutation = useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["addresses"] }),
  });

  // Функция для удаления
  const handleDelete = (id: number) => {
    if (window.confirm("Вы уверены, что хотите удалить этот адрес?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <>
      {addresses?.results.map((addr: AddressCard) => (
        <div
          key={addr.id}
          className={`border ${
            selectedAddress === addr.id ? "border-[#0162DD]" : "border-gray-300"
          } p-4 rounded-xl bg-white flex flex-col items-start gap-5 max-w-[330px] min-w-[290px]`}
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
                <div className="flex items-center justify-between">
                  <p className="font-medium">{addr.address}</p>
                  <div className="flex gap-3">
                    <div onClick={() => onEdit(addr.id)}>
                      <Icon
                        style="cursor-pointer min-w-[24px] min-h-[24px]"
                        icon="/edit_icon.svg"
                        width={24}
                        height={24}
                      />
                    </div>
                    <div onClick={() => handleDelete(addr.id)}>
                      <Icon
                        style="cursor-pointer min-w-[24px] min-h-[24px]"
                        icon="/delete_icon_addr.svg"
                        width={24}
                        height={24}
                      />
                    </div>
                  </div>
                </div>
                <p>
                  Дом {addr.house_number}, Кв:№{addr.number_of_apartments}
                </p>
                {/* <p>Контактное лицо - {addr.contact_person ?? "Нет данных"}</p> */}
                <p>
                  Контактное лицо -{" "}
                  {user ? (
                    <span className="capitalize">
                      {user?.first_name} {user?.last_name}
                    </span>
                  ) : (
                    <span>Нет данных</span>
                  )}
                </p>

                <p>
                  Номер телефона:
                  <span className="font-semibold">
                    +{user?.phone ? user?.phone : "Нет номера"}
                  </span>
                </p>
              </div>
            </label>
          </div>
          {/* <button className="text-[#0162DD] border border-[#0162DD] hover:text-white hover:bg-[#0162DD] px-[30px] py-[12px] rounded-full transition duration-300 min-w-[190px] whitespace-nowrap text-[14px] font-semibold max-w-[230px]">
            Оформить Заказ
          </button> */}
        </div>
      ))}
    </>
  );
};
