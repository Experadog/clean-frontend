"use client";
import Icon from "@/components/UI/icon/icon";
import { AddressCard } from "./AddressCard";
import { useState } from "react";
import AddressModal, { AddressFormData } from "./AddressModal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAddress,
  editAddress,
  getAddresses,
  getUserApi,
} from "../api/api";
import Image from "next/image";
import { useReservationContext } from "@/Context/ReservationContext";

export default function MyAddresses() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false); // Флаг для редактирования
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null); // ID адреса для редактирования
  const [formData, setFormData] = useState<AddressFormData>({
    city: 0,
    address: "",
    house_number: "",
    number_of_apartments: null,
    entrance_number: null,
    floor: null,
    intercom_code: null,
    additional_information: "",
    contact_name: "",
    contact_relation: "",
    contact_phone: "",
  });

  const { isMobile, isSidebarOpen, setIsSidebarOpen } = useReservationContext();

  const [errors, setErrors] = useState({
    contact_name: false,
    contact_phone: false,
  });

  const { data: userData } = useQuery({
    queryKey: ["user-me"],
    queryFn: () => getUserApi(),
    select: (data) => data.data,
  });

  const {
    data: addresses,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => getAddresses(),
    select: (data) => data.data,
  });

  // Добавление адреса
  const addNewAddressMutation = useMutation({
    mutationFn: createAddress,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["addresses"] }),
  });

  // Редактирование адреса
  const editAddressMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: AddressFormData }) =>
      editAddress(id, data), // Теперь мы принимаем объект с id и data
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["addresses"] }),
  });

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Убираем ошибку при вводе
    if (value.trim() !== "") {
      setErrors((prev) => ({ ...prev, [name]: false }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      contact_name: formData.contact_name?.trim() === "",
      contact_phone: formData.contact_phone?.trim() === "",
    };
    setErrors(newErrors);

    return !newErrors.contact_name && !newErrors.contact_phone;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const addressData = {
      city: formData.city,
      address: formData.address,
      house_number: formData.house_number,
      number_of_apartments: formData.number_of_apartments,
      entrance_number: formData.entrance_number,
      floor: formData.floor,
      intercom_code: formData.intercom_code,
      additional_information: formData.additional_information,
      contact_name: formData.contact_name,
      contact_relation: formData.contact_relation,
      contact_phone: formData.contact_phone,
    };

    // Если редактируем, то обновляем адрес
    if (isEditMode && editingAddressId !== null) {
      editAddressMutation.mutate(
        { id: editingAddressId, data: addressData },
        {
          onSuccess: () => {
            setIsModalOpen(false);
            setIsEditMode(false);
            setEditingAddressId(null);
            setFormData({
              city: 0,
              address: "",
              house_number: "",
              number_of_apartments: null,
              entrance_number: null,
              floor: null,
              intercom_code: null,
              additional_information: "",
              contact_name: "",
              contact_relation: "",
              contact_phone: "",
            });
          },
          onError: (error) => {
            console.error("Ошибка при редактировании адреса:", error);
          },
        }
      );
    } else {
      // Добавляем новый адрес
      addNewAddressMutation.mutate(addressData, {
        onSuccess: () => {
          setIsModalOpen(false);
          setFormData({
            city: 0,
            address: "",
            house_number: "",
            number_of_apartments: null,
            entrance_number: null,
            floor: null,
            intercom_code: null,
            additional_information: "",
            contact_name: "",
            contact_relation: "",
            contact_phone: "",
          });
        },
        onError: (error) => {
          console.error("Ошибка при добавлении адреса:", error);
        },
      });
    }
  };

  const handleEdit = (addressId: number) => {
    const addressToEdit = addresses?.results.find(
      (address: { id: number }) => address.id === addressId
    );
    if (addressToEdit) {
      setFormData({
        city: addressToEdit.city,
        address: addressToEdit.address,
        house_number: addressToEdit.house_number,
        number_of_apartments: addressToEdit.number_of_apartments,
        entrance_number: addressToEdit.entrance_number,
        floor: addressToEdit.floor,
        intercom_code: addressToEdit.intercom_code,
        additional_information: addressToEdit.additional_information,
        contact_name: addressToEdit.contact_name,
        contact_relation: addressToEdit.contact_relation,
        contact_phone: addressToEdit.contact_phone,
      });
      setIsEditMode(true);
      setEditingAddressId(addressId);
      setIsModalOpen(true);
    }
  };

  if (isLoading) return <p>Загрузка...</p>;
  if (error) return <p>Ошибка загрузки</p>;

  return (
    <>
      {isMobile && !isSidebarOpen && (
        <div className="bg-white flex items-center justify-between pt-3 px-3 mobile:border-b mobile:pb-3">
          <div className="flex items-center gap-[10px]">
            <div className="border-r pr-[10px]">
              <button
                className="items-center gap-2 p-2 text-gray-700 mobile:flex hidden"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Image src="/arrowBack.svg" width={24} height={24} alt="ss" />
              </button>
            </div>
            <div>
              <p className="text-base font-semibold text-[#39434F]">Мои адреса</p>
            </div>
          </div>
        </div>
      )}

      <div className="my-6 p-6 mobile:p-0 bg-white rounded-xl h-screen mobile:mt-0 mobile:rounded-none">
        <h2 className="font-medium text-2xl mb-7 mobile:hidden">Мои адреса</h2>
        <div className="flex items-center mobile:justify-center flex-wrap gap-4 mobile:p-3">
          <AddressCard
            addresses={addresses}
            user={userData}
            onEdit={handleEdit}
          />
          <button
            onClick={() => setIsModalOpen(true)}
            className="border border-gray-300 p-4 rounded-xl bg-white flex items-center gap-2 justify-center cursor-pointer hover:border-[#0162DD] max-w-[330px] w-full"
          >
            Добавить новый адрес
            <Icon width={22} height={22} icon="/plusIcon.svg" />
          </button>
        </div>

        {isModalOpen && (
          <AddressModal
            formData={formData}
            setFormData={setFormData}
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onChange={handleInputChange}
            onSubmit={handleSubmit}
            errors={errors}
          />
        )}
      </div>
    </>
  );
}
