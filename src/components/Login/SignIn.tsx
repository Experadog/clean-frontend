"use client";
import { api } from "@/app/axios";
import { formatPhoneNumberLive } from "@/utls";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { FormEvent, useState } from "react";

type SignInType = {
  setOtpModal: (val: boolean) => void;
  setLoginModal: (val: boolean) => void;
  setRegistrationModal: (val: boolean) => void;
};

export default function SignIn({
  setOtpModal,
  setLoginModal,
  setRegistrationModal,
}: SignInType) {
  const t = useTranslations();
  const [userNumber, setUserNumber] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null); // Очистка ошибки перед отправкой

    try {
      await api.post("/users/login/", { phone: userNumber.slice(1) });
      setLoginModal(false);
      setOtpModal(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      if (e.response?.status === 400) {
        setError("Пользователь не найден");
      } else {
        setError("Что то пошло не так");
      }
    }
  };

  const onChangeUserNumber = async (value: string) => {
    await setUserNumber(value);
    // localStorage.setItem("phoneNumber", value);
    Cookies.set("phoneNumber", value);
  };

  return (
    <div className="flex flex-col gap-4 my-5">
      <div className="py-3">
        <h2 className="text-2xl text-center text-[#333333]">{t("signIn")}</h2>
        <p className="text-base text-[#666666CC] text-center font-medium">
          {t("fullAccessToAllCompanies")}
        </p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <input
          type="tel"
          value={formatPhoneNumberLive(userNumber)}
          onChange={(event) => {
            const input = event.target.value;
            const digits = input.replace(/\D/g, ""); // убираем всё, кроме цифр

            // Сохраняем в стейт +996555715122 (неформатированный)
            let finalDigits = digits;
            if (!finalDigits.startsWith("996")) {
              finalDigits = "996" + finalDigits.replace(/^996/, "");
            }

            onChangeUserNumber("+" + finalDigits); // сохраняем как "+996555715122"
          }}
          className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
          placeholder="+996"
          required
        />

        {error && <p className="text-red text-sm text-center">{error}</p>}

        <button
          type="submit"
          className="button rounded-[40px] text-lg py-3 bg-blue-100 text-white disabled:bg-disabled hover:bg-blue-300 transition duration-300"
          disabled={error === "Пользователь не найден"}
        >
          {t("continue")}
        </button>

        <button
          type="button"
          onClick={() => setRegistrationModal(true)} // Открытие модального окна регистрации
          className="text-blue-500 text-sm text-center underline"
        >
          У вас еще нет аккаунта? - Зарегистрироваться
        </button>
      </form>
    </div>
  );
}
