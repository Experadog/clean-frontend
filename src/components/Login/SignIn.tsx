"use client";
import { api } from "@/app/axios";
import { formatPhoneNumberLive } from "@/utls";
import { AxiosError } from "axios";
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
    setError(null);

    try {
      await api.post("/users/login/", { phone: userNumber });
      setLoginModal(false);
      setOtpModal(true);
    } catch (error) {
      const err = error as AxiosError<{ detail: string }>;
      const message =
        err.response?.data?.detail ?? `${t("loginError")}`;
      setError(message);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
    const fullNumber = "996" + digits;
    setUserNumber(fullNumber);
    Cookies.set("phoneNumber", fullNumber);

    if (fullNumber.length === 12) {
      setError(null);
    }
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
        <div className="flex items-center border border-border_input rounded-xl px-5 py-3 bg-white">
          <span className="text-black-100 text-base mr-2 select-none">+996</span>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={13}
            value={formatPhoneNumberLive(userNumber)}
            onChange={handlePhoneChange}
            className="flex-1 outline-none text-black-100 text-base"
            required
          />
        </div>

        {error && <p className="text-red text-sm text-center">{error}</p>}

        <button
          type="submit"
          className="button rounded-[40px] text-lg py-3 bg-blue-100 text-white disabled:bg-disabled hover:bg-blue-300 transition duration-300"
          disabled={!!error || userNumber.length !== 12}
        >
          {t("continue")}
        </button>

        <button
          type="button"
          onClick={() => {
            setLoginModal(false);
            setRegistrationModal(true);
          }}
          className="text-blue-500 text-sm text-center underline"
        >
          {t("don'tHaveAnAccountYetRegister")}
        </button>
      </form>
    </div>
  );
}
