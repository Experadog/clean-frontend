"use client";
import Icon from "@/components/UI/icon/icon";
import { AddressCard } from "./AddressCard";
import { useState } from "react";
import AddressModal, { AddressFormData } from "./AddressModal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createAddress, getAddresses, getUserApi } from "../api/api";

export default function MyAddresses() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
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
  };

  if (isLoading) return <p>Загрузка...</p>;
  if (error) return <p>Ошибка загрузки</p>;

  return (
    <div className="my-6 p-6 bg-white rounded-xl h-screen">
      <h2 className="font-medium text-2xl mb-7">Мои адреса</h2>
      <div className="grid grid-cols-2 gap-4 tablet:grid-cols-1">
        <AddressCard addresses={addresses} user={userData} />
        <button
          onClick={() => setIsModalOpen(true)}
          className="border border-gray-300 p-4 rounded-xl bg-white flex items-center gap-2 justify-center w-full cursor-pointer hover:border-[#0162DD] tablet:w-[350px]"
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
  );
}
