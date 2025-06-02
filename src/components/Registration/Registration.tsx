import { api } from "@/app/axios";
import { formatPhoneNumberLive } from "@/utls";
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
  const [userData, setUserData] = useState({
    phone: "",
    first_name: "",
    last_name: "",
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState(null);

  const onRegistrationSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    api
      .post("/users/registration/", {
        phone: userData.phone.slice(1),
        first_name: userData.first_name,
        last_name: userData.last_name,
      })
      .then(() => {
        setOtp(true);
        setIsVisible(false);
        setUserData({
          phone: "",
          first_name: "",
          last_name: "",
        });
      })
      .catch((e) => {
        setError(e.response.data);
        setOtp(true);
        setIsVisible(false);
      });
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
            className="flex  flex-col gap-4"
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
            <input
              type="text"
              value={userData.last_name}
              className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
              placeholder={t("surname")}
              required
              onChange={(e) =>
                setUserData((prev) => ({ ...prev, last_name: e.target.value }))
              }
            />
            <input
              type="tel"
              value={formatPhoneNumberLive(userData.phone)}
              className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
              placeholder="+996"
              required
              onChange={(event) => {
                const input = event.target.value;
                const digits = input.replace(/\D/g, "");

                let formatted = digits;
                if (!formatted.startsWith("996")) {
                  formatted = "996" + formatted.replace(/^996/, "");
                }

                const finalValue = "+" + formatted;

                setUserData((prev) => ({ ...prev, phone: finalValue }));
                // localStorage.setItem("phoneNumber", finalValue);
                Cookies.set("phoneNumber", finalValue);
              }}
            />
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
