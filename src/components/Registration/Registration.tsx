import { api } from "@/app/axios";
import { formatPhoneNumberLive } from "@/utls";
import type { AxiosError } from "axios";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import Modal from "../UI/Modal/Modal";

type RegistrationType = {
  isVisible: boolean;
  setIsVisible: (val: boolean) => void;
  setOtp: (val: boolean) => void;
};
export default function Registration({
  isVisible,
  setIsVisible,
  setOtp,
}: RegistrationType) {
  const t = useTranslations();
  const [error, setError] = useState<string | null>(null);
  const [userData, setUserData] = useState({
    phone: "",
    first_name: "",
    // last_name: "",
  });


  const onRegistrationSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    try {
      await api.post("/users/registration/", {
        phone: userData.phone,
        first_name: userData.first_name,
      });

      setOtp(true);
      setIsVisible(false);
      setUserData({ phone: "", first_name: "" });
    } catch (error) {
      const err = error as AxiosError<{ detail: string }>;
      const message =
        err.response?.data?.detail ?? `${t("registerError")}`;
      setError(message);
    }
  };



  return (
    <Modal isVisible={isVisible} setIsVisible={setIsVisible}>
      <div className="max-w-[406px]">
        <div className="flex flex-col gap-4 my-5">
          <div className="py-3">
            <h2 className="text-2xl text-center text-[#333333]">
              {t("registration")}
            </h2>
            <p className="text-base text-gray text-center font-medium text-[#666666CC]">
              {t("fullAccessToAllCompanies")}
            </p>
          </div>
          <form
            onSubmit={onRegistrationSubmit}
            className="flex flex-col gap-4"
          >
            <input
              type="text"
              value={userData.first_name}
              className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
              placeholder={t("name")}
              required
              onChange={(e) =>
                setUserData((prev) => ({ ...prev, first_name: e.target.value }))
              }
            />
            {/* <input
              type="text"
              value={userData.last_name}
              className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
              placeholder={t("surname")}
              required
              onChange={(e) =>
                setUserData((prev) => ({ ...prev, last_name: e.target.value }))
              }
            /> */}
            <div className="flex items-center border border-border_input rounded-xl px-5 py-3 bg-white">
              <span className="text-black-100 text-base mr-2 select-none">+996</span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={13}
                value={formatPhoneNumberLive(userData.phone)}
                onChange={(e) => {
                  const rawDigits = e.target.value.replace(/\D/g, "").slice(0, 9);
                  const fullNumber = "996" + rawDigits;
                  setUserData((prev) => ({ ...prev, phone: fullNumber }));
                  Cookies.set("phoneNumber", fullNumber);
                }}
                className="flex-1 outline-none text-black-100 text-base"
              />
            </div>
            {error && (
              <p className="text-red text-sm text-center">{error}</p>
            )}
            <button
              type="submit"
              className="button rounded-[40px] text-lg  py-3 bg-blue-100 text-white disabled:bg-disabled hover:bg-blue-300 transition duration-300"
              disabled={false}
            >
              {t("continue")}
            </button>
            <div>
              {/* {error ? <p>{error}</p> : null} */}
              <p className="text-base text-center text-[#292929E5]">
                {t("byUsingCleanYouAgree")}{" "}
                <span className="text-[#0162DD] hover:cursor-pointer">
                  {t("withTermsOfServiceAndPrivacyPolicy")}.
                </span>
              </p>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
}
