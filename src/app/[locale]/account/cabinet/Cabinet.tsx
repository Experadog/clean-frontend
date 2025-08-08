"use client";
import { api } from "@/app/axios";
import Icon from "@/components/UI/icon/icon";
import { useReservationContext } from "@/Context/ReservationContext";
import { formatPhoneNumber } from "@/utls";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { getUserApi } from "../api/api";

export type UserType = {
  first_name: string;
  last_name: string;
  phone: string;
  telegram: string;
  email: string;
  whatsapp: string;
};

export default function Cabinet() {
  const t = useTranslations();
  const { data: userData, refetch } = useQuery({
    queryKey: ["user-me"],
    queryFn: getUserApi,
    select: (data) => data.data,
  });

  const [error, setError] = useState<string | null>(null);
  const [userFormData, setUserFormData] = useState<UserType>({
    first_name: "",
    last_name: "",
    phone: "",
    telegram: "",
    email: "",
    whatsapp: "",
  });

  const { isMobile, isSidebarOpen, setIsSidebarOpen } = useReservationContext();
  const [isWhatsappSameAsPhone, setIsWhatsappSameAsPhone] = useState(false);

  useEffect(() => {
    if (userData) {
      setUserFormData((prev) => ({
        ...prev,
        ...userData,
      }));
    }
  }, [userData]);

  const avatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      const renamedFile = new File([file], file.name.substring(0, 99), {
        type: file.type,
      });
      formData.append("avatar", renamedFile);

      return api.patch("/users/me/update/", formData, {
        headers: {
          // Authorization: `Bearer ${localStorage.getItem("access")}`,
          Authorization: `Bearer ${Cookies.get("access_token")}`,
          "Content-Type": "multipart/form-data",
        },
      });
    },
    onSuccess: () => {
      refetch();
    },
    onError: (error) => {
      console.error("Ошибка загрузки аватара", error);
    },
  });

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      avatarMutation.mutate(file);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const phoneValue = e.target.value;
    setUserFormData((prev) => ({
      ...prev,
      phone: phoneValue,
      whatsapp: isWhatsappSameAsPhone ? phoneValue : prev.whatsapp,
    }));
  };

  const handleWhatsappChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const whatsappValue = e.target.value;
    // Убираем "+" только если он стоит в начале номера
    const formattedWhatsapp = whatsappValue.startsWith("+")
      ? whatsappValue.replace(/^\+/, "")
      : whatsappValue;

    setUserFormData((prev) => ({
      ...prev,
      whatsapp: formattedWhatsapp,
    }));
  };

  const handleWhatsappCheckboxChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const isChecked = e.target.checked;
    setIsWhatsappSameAsPhone(isChecked);
    if (isChecked) {
      setUserFormData((prev) => ({
        ...prev,
        whatsapp: prev.phone, // Если чекбокс выбран, синхронизируем whatsapp с phone
      }));
    } else {
      setUserFormData((prev) => ({
        ...prev,
        whatsapp: "",
      }));
    }
  };

  const handleSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      try {
        await api.patch(
          `/users/me/update/`,
          {
            first_name: userFormData.first_name,
            last_name: userFormData.last_name,
            phone: userFormData.phone.replace(/^\+/, ""),
            telegram: userFormData.telegram,
            email: userFormData.email,
            whatsapp: userFormData.whatsapp.replace(/^\+/, ""),
          },
          {
            headers: {
              // Authorization: `Bearer ${localStorage.getItem("access")}`,
              Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
          }
        );
      } catch (e: unknown) {
        if (e instanceof AxiosError) {
          setError(e.response?.data || "Ошибка обновления данных");
          console.error(e);
        } else {
          setError("Неизвестная ошибка");
          console.error("Неизвестная ошибка", e);
        }
      }
    },
    [userFormData]
  );

  if (!userData) return null;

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
              <p className="text-base font-semibold text-[#39434F]">{t("account")}</p>
            </div>
          </div>
        </div>
      )}
      <div
        className={`mt-6 mobile:mx-4 mobile:mt-5 mobile:px-4 p-6 mobile:pt-[100px] bg-white rounded-xl shadow-md relative mobile:mb-[90px] ${isMobile && isSidebarOpen ? "hidden" : "block"
          } ${isMobile ? "" : "h-screen"}`}
      >
        <div className="hidden mobile:block bg-[url('/cabinetBg.svg')] bg-center bg-cover w-full h-[100px] rounded-t-xl absolute top-0 left-0"></div>
        <div className="flex items-center gap-5 border-b pb-4 mb-4 mobile:pt-3">
          <div className="relative w-16 h-16">
            <Image
              src={userData.avatar || "/avatar.svg"}
              alt="avatar"
              className="w-16 h-16 rounded-full object-cover"
              width={64}
              height={64}
            />
            <label className="absolute bottom-[-3px] right-[-8px] cursor-pointer">
              <Icon icon="/edit_icon.svg" width={24} height={24} />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </label>
          </div>

          <div>
            <h2 className="text-lg font-medium capitalize">
              {userFormData.first_name} {userFormData.last_name}
            </h2>
            <div className="flex items-center gap-2">
              <span>{formatPhoneNumber(userFormData.phone)}</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-b pb-6 mobile:pb-0 mobile:border-none"
        >
          <h3 className="text-md font-medium mb-2">{t("personalData")}</h3>
          <div className="grid grid-cols-3 gap-4 mobile:grid-cols-1">
            <div className="flex flex-col gap-2">
              <label className="text-sm text-[#666666]">{t("surname")}</label>
              <input
                type="text"
                name="last_name"
                value={userFormData.last_name || ""}
                onChange={(e) =>
                  setUserFormData((prev) => ({
                    ...prev,
                    last_name: e.target.value,
                  }))
                }
                className="border rounded-[12px] py-2 pr-2 w-full pl-5"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm text-[#666666]">{t("name")} *</label>
              <input
                type="text"
                name="first_name"
                value={userFormData.first_name || ""}
                required
                onChange={(e) =>
                  setUserFormData((prev) => ({
                    ...prev,
                    first_name: e.target.value,
                  }))
                }
                className="border rounded-[12px] py-2 pr-2 w-full pl-5"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm text-[#666666]">{t("email")}</label>
              <input
                type="email"
                name="email"
                value={userFormData.email || ""}
                onChange={(e) =>
                  setUserFormData((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                className="border rounded-[12px] py-2 pr-2 w-full pl-5"
              />
            </div>
          </div>

          <div className="border-b pb-6">
            <h3 className="text-md font-medium mt-6 mb-2">{t("contactInformation")}</h3>
            <div className="grid grid-cols-3 gap-4 mobile:grid-cols-1">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#666666]">
                  {t("phoneNumber")} *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formatPhoneNumber(userFormData?.phone) || ""}
                  required
                  onChange={handlePhoneChange}
                  className="border rounded-[12px] py-2 pr-2 w-full pl-5"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#666666]">{t("telegram")} *</label>
                <input
                  type="text"
                  name="telegram"
                  value={userFormData.telegram || ""}
                  onChange={(e) =>
                    setUserFormData((prev) => ({
                      ...prev,
                      telegram: e.target.value,
                    }))
                  }
                  className="border rounded-[12px] py-2 pr-2 w-full pl-5"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#666666] flex justify-between items-center whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={isWhatsappSameAsPhone}
                      onChange={handleWhatsappCheckboxChange}
                    />
                    Whatsapp
                  </div>
                  <span>{t("likePhoneNumber")}</span>
                </label>
                <input
                  type="tel"
                  name="whatsapp"
                  value={formatPhoneNumber(userFormData?.whatsapp) || ""}
                  onChange={handleWhatsappChange}
                  className="border rounded-[12px] py-2 pr-2 w-full pl-5"
                />
              </div>
            </div>
          </div>

          {error && <p className="text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={false}
            className="mt-6 px-4 py-2 bg-blue-500 text-white rounded-[100px]"
          >
            {t("saveChanges")}
          </button>
        </form>
      </div>
    </>
  );
}
