"use client";
import Icon from "@/components/UI/icon/icon";
import { useState } from "react";
import { useReservationContext } from "@/Context/ReservationContext";
import { MobileHeader } from "./components/MobileHeader";
import {
  AddresItemType,
  AddressData,
  ContactType,
} from "../../reservation/types";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { deleteAddress, getAddresses, getCityes } from "../api/api";
import {
  createAddress,
  editAddress,
  getContactsApi,
} from "../../reservation/api/api";
import { useTranslations } from "next-intl";
import AddAddressModal from "./AddAddressModal";
import { formatPhoneNumber } from "@/utls";
import EditAddressModal from "../../reservation/components/ModalReservation/EditAddressModal";

export default function MyAddresses() {
  const t = useTranslations();
  const { isMobile, isSidebarOpen, setIsSidebarOpen } = useReservationContext();
  const { address, setAddres } = useReservationContext();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setSsAddModalOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddresItemType | null>(
    null
  );
  const [formAddressData, setAddressData] = useState<AddressData>({
    id: 0,
    city: 0,
    address: "",
    house_number: "",
    number_of_apartments: null,
    entrance_number: null,
    floor: null,
    intercom_code: null,
    is_default: true,
    additional_information: "",
    address_contact_persons: [],
  });

  const addresses = useQuery({
    queryKey: ["addresses"],
    queryFn: () => getAddresses(),
    select: (data) => data.data,
  });

  const cityes = useQuery({
    queryKey: ["list-address"],
    queryFn: () => getCityes(),
    select: (data) => data.data,
  });

  const { data: contacts } = useQuery({
    queryKey: ["contacts"],
    queryFn: () => getContactsApi(),
    select: (data) => data.data,
  });

  const validateAddressData = (data: AddressData) => {
    if (!data.city || data.city < 0) return false;
    if (!data.address || data.address.trim() === "") return false;
    if (!data.house_number || data.house_number.trim() === "") return false;
    return true;
  };

  const addNewAddressMutation = useMutation({
    mutationFn: createAddress,
    onSuccess: (newAddress) => {
      addresses.refetch();
      setAddres(newAddress.data.id);
    },
    onError: (error: unknown) => {
      // Проверяем, является ли ошибка экземпляром AxiosError
      if (error instanceof AxiosError) {
        if (error.response?.data) {
          console.error(
            "Ошибка добавления адреса (response):",
            error.response.data
          );
        } else {
          console.error("Ошибка добавления адреса (message):", error.message);
        }
      } else {
        console.error("Неизвестная ошибка добавления адреса:", error);
      }
    },
  });

  const updateAddressMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: AddressData }) =>
      editAddress(id, data),
    onSuccess: () => {
      addresses.refetch();
      setIsEditModalOpen(false);
    },
    onError: (error) => {
      console.error("Ошибка обновления адреса:", error);
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => {
      addresses.refetch(); // Обновляет список адресов после удаления
    },
    onError: (error) => {
      console.error("Ошибка при удалении адреса:", error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateAddressData(formAddressData)) {
      console.error("Некорректные данные формы:", formAddressData);
      return;
    }

    addNewAddressMutation.mutate(formAddressData, {
      onSuccess: async (newAddress) => {
        setAddres(newAddress.data.id);
        await addresses.refetch();
      },
      onError: (error: unknown) => {
        if (error instanceof AxiosError) {
          console.error(
            "Ошибка добавления адреса:",
            error.response?.data || error.message
          );
        } else {
          console.error("Неизвестная ошибка:", error);
        }
      },
    });
    setSsAddModalOpen(false);
  };

  const handleEdit = (item: AddresItemType) => {
    setSelectedAddress(item);
    setIsEditModalOpen(true);
  };

  const handleDeleteAddress = (id: number) => {
    deleteAddressMutation.mutate(id);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setAddressData((prev) => ({
      ...prev,
      [name]: name === "city" ? Number(value) : value,
    }));
  };

  return (
    <>
      {isMobile && !isSidebarOpen && (
        <MobileHeader onBack={() => setIsSidebarOpen(true)} />
      )}

      <div className="my-6 p-6 mobile:p-0 bg-white rounded-xl h-screen mobile:mt-0 mobile:rounded-none relative">
        <h2 className="font-medium text-2xl mb-7 mobile:hidden">Мои адреса</h2>
        <div className="grid grid-cols-2 laptop:grid-cols-1 gap-4 mobile:p-3 mobile:pb-[85px]">
          {addresses?.data?.results.map((item: AddresItemType) => (
            <div
              className="flex flex-row justify-between bg-white rounded-xl p-4 gap-[6px] border border-[#ECECEC]"
              key={item.id}
            >
              <div className="flex justify-start items-start mt-2">
                <input
                  checked={item.id === address}
                  onChange={() => {
                    setAddres(item.id);
                  }}
                  className="w-5 h-5"
                  type="radio"
                />
              </div>

              <div className="flex-1 flex flex-col gap-2">
                <h2 className="text-base font-semibold text-[#17183B] leading-6">
                  г.{item.city.name}
                </h2>
                <h2 className="text-base font-semibold text-[#17183B] leading-6">
                  ул.{item.address}
                </h2>
                <h2 className="text-base font-normal leading-6 gap-2 flex flex-row">
                  {item.number_of_apartments && (
                    <span>кв: №{item.number_of_apartments},</span>
                  )}
                  <span>дом: №{item.house_number}</span>
                </h2>

                {contacts?.results.map((contactPerson: ContactType) => (
                  <div
                    key={contactPerson.id}
                    className="flex-1 flex flex-col gap-2"
                  >
                    <h2 className="text-base font-semibold text-[#17183B] leading-6">
                      <span className="font-normal">{t("name")} - </span>
                      {contactPerson.first_name}
                    </h2>
                    <h2 className="text-base font-semibold text-[#17183B] leading-6">
                      <span className="font-normal">
                        {t("contactPerson")} -{" "}
                      </span>
                      {contactPerson.contact_person}
                    </h2>
                    <h2 className="text-base font-semibold text-[#17183B] leading-6">
                      <span className="font-normal">{t("phoneNumber")} - </span>
                      {formatPhoneNumber(contactPerson.phone)}
                    </h2>
                  </div>
                ))}

                {/* <h2 className="text-base font-semibold text-[#17183B] leading-6">
                  {item.contact_persons?.map((person: ContactType) => (
                    <button
                      key={item.id}
                      onClick={() => handleEditClick(person)}
                    >
                      <Icon icon="/edite_icon.svg" width={24} height={24} />
                    </button>
                  ))}

                  <span className="font-normal">
                    {t("contactPerson")} -
                    {item.contact_persons && item.contact_persons.length > 0 ? (
                      <ul className="list-none ml-4">
                        {item.contact_persons.map((person) => (
                          <li key={person.id}>
                            {person.contact_person} ,{person.first_name}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="ml-1 text-gray-500">не указано</span>
                    )}
                  </span>
                </h2> */}
              </div>
              <div className="flex flex-row gap-1 items-start">
                <button onClick={() => handleEdit(item)}>
                  <Icon icon="/edite_icon.svg" width={24} height={24} />
                </button>
                <button onClick={() => handleDeleteAddress(item.id)}>
                  <Icon icon="/delete_icon.svg" width={24} height={24} />
                </button>
              </div>
              {/* <button className="text-[#0162DD] border border-[#0162DD] hover:text-white hover:bg-[#0162DD] px-[30px] py-[12px] rounded-full transition duration-300 min-w-[190px] whitespace-nowrap text-[14px] font-semibold max-w-[230px]">
                      Оформить Заказ
                    </button> */}
            </div>
          ))}

          {/* {selectedAddress && (
            <ChangeAddressModal
              isOpen={isEditModalOpen}
              onClose={() => setIsEditModalOpen(false)}
              cityes={cityes.data?.results || []}
              addressData={{
                ...selectedAddress,
                city: selectedAddress.city?.id || 0,
                house_number: String(selectedAddress.house_number),
              }}
              onUpdate={(updatedData) =>
                updateAddressMutation.mutate({
                  id: updatedData.id,
                  data: updatedData,
                })
              }
            />
          )} */}

          {selectedAddress && (
                          <EditAddressModal
                              isOpen={isEditModalOpen}
                              onClose={() => setIsEditModalOpen(false)}
                              addressData={{
                                  ...selectedAddress,
                                  city: selectedAddress.city?.id || 0,
                                  house_number: String(selectedAddress.house_number),
                              }}
                              onUpdate={(updatedData) =>
                                  updateAddressMutation.mutate({
                                      id: updatedData.id,
                                      data: updatedData,
                                  })
                              }
                              cityes={cityes.data?.results || []}
                          />
                      )}
          <button
            onClick={() => setSsAddModalOpen(true)}
            className="border border-gray-300 p-4 rounded-xl bg-white flex items-center gap-2 justify-center cursor-pointer hover:border-[#0162DD]"
          >
            Добавить новый адрес
            <Icon width={22} height={22} icon="/plusIcon.svg" />
          </button>
        </div>

        {isAddModalOpen && (
          <AddAddressModal
            isOpen={isAddModalOpen}
            onClose={() => setSsAddModalOpen(false)}
            addressData={formAddressData}
            cityes={cityes.data?.results || []}
            handleSubmit={handleSubmit}
            handleChange={handleChange}
          />
        )}
      </div>
    </>
  );
}
