import { api } from "@/app/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";

type OtpType = {
  otpModal: boolean;
  setOtpModal: (val: boolean) => void;
};

export default function OTP({ otpModal, setOtpModal }: OtpType) {
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [error, setError] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const t = useTranslations();

  useEffect(() => {
    if (otpModal) {
      const storedPhone =
        // localStorage.getItem("phoneNumber")
        Cookies.get("phoneNumber");
      if (storedPhone) {
        setPhoneNumber(storedPhone);
      }

      setTimeLeft(20); // Запуск таймера при открытии модального окна
    }
  }, [otpModal]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const { mutate } = useMutation({
    mutationKey: ["otp"],
    mutationFn: () => api.post("/users/activate/otp/", { code: otp.join("") }),
    onSuccess: async (data) => {
      queryClient.invalidateQueries({
        queryKey: ["user-me"],
      });

      const isLocal = window.location.hostname === "localhost";

      const cookieOptions = {
        path: "/",
        secure: false,
        sameSite: "Lax" as "lax",
        ...(isLocal ? {} : { domain: ".clean.kg" }),
      };

      // localStorage.setItem("access", data.data.access);
      Cookies.set("access_token", data.data.access, cookieOptions);

      await queryClient.invalidateQueries({ queryKey: ["user-me"] });
      await queryClient.refetchQueries({ queryKey: ["user-me"], exact: true });

      window.dispatchEvent(new Event('clean:authChanged'));

      setOtpModal(false);
      setOtp(Array(6).fill(""));
      setError(false);
    },
    onError: () => {
      setError(true);
    },
  });

  const onOTPCodeSend = (e: FormEvent<HTMLElement>) => {
    e.preventDefault();
    mutate();
  };

  const onResendPhoneNumber = () => {
    if (timeLeft > 0 || !phoneNumber) return;

    api
      .post("/users/login/", { phone: phoneNumber.slice(1) })
      .then(() => {
        setOtpModal(true);
        setTimeLeft(20);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleChange = (element: string, index: number) => {
    if (!isNaN(Number(element)) || element === "") {
      const newOtp = [...otp];
      newOtp[index] = element;
      setOtp(newOtp);

      // Move focus to the next input if element is entered
      if (element && index < otp.length - 1) {
        (
          document.getElementById(`otp-input-${index + 1}`) as HTMLElement
        ).focus();
      }
    }
  };

  const handleBackspace = (index: number) => {
    if (otp[index] === "" && index > 0) {
      (
        document.getElementById(`otp-input-${index - 1}`) as HTMLElement
      ).focus();
    }
  };

  const isButtonDisabled = otp.some((value) => value === "");

  if (!otpModal) return null;

  return (
    <div className="w-full h-full fixed top-0 backdrop-brightness-75 backdrop-blur-md flex justify-center items-center z-30">
      <div className="relative min-w-[406px] tablet:min-w-full bg-white rounded-[24px] tablet:rounded-none justify-center flex flex-col tablet:w-full tablet:h-full items-center shadow px-8 py-6 gap-3">
        <button
          onClick={() => setOtpModal(false)}
          className="absolute right-5 top-5 hover:bg-gray rounded-full"
        >
          <Image src={"/clear_icon.svg"} width={32} height={32} alt={"ss"} />
        </button>
        <Image
          className="tablet:flex hidden"
          src={"/logo_icon.svg"}
          width={190}
          height={165}
          alt="picture"
        />

        <div className="py-3">
          <h2 className="text-2xl text-center font-medium text-[#333333]">
            {t("enterCode")}
          </h2>
          <p className="text-base text-gray text-center text-[#666666CC]">
            {t("weSentAnSMS")} {phoneNumber}
          </p>
        </div>
        <form
          className="flex flex-col justify-center gap-4"
          onSubmit={onOTPCodeSend}
        >
          <div className="flex items-center justify-center gap-3 tablet:gap-1">
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength={1}
                id={`otp-input-${index}`}
                value={data}
                onInput={(e) =>
                  handleChange((e.target as HTMLInputElement).value, index)
                }
                onKeyDown={(e) => {
                  if (e.key === "Backspace") {
                    handleBackspace(index);
                  }
                }}
                inputMode="numeric"
                className={`w-14 h-14 text-center text-[28px] text-[#000000] outline-none ${error ? "border-red" : "border-border_input"
                  } font-medium rounded-[15px] border focus:border-black active:border-b-gray-200`}
              />
            ))}
          </div>
          {error && (
            <p className="text-red text-base font-normal text-center">
              {t("wrongCode")}
            </p>
          )}

          <button
            disabled={isButtonDisabled}
            className="bg-blue-100 opacity-75 text-white text-lg rounded-[40px] w-full py-3 disabled:bg-disabled disabled:cursor-not-allowed hover:bg-sky-hover transition duration-300"
          >
            {t("signIn")}
          </button>
          <div className="flex justify-center items-center">
            <button
              className="text-base disabled:cursor-not-allowed"
              onClick={onResendPhoneNumber}
              disabled={timeLeft > 0}
            >
              {t("sendCodeAgain")}
            </button>
            <span className="text-[#0162DD] px-2">
              00:{timeLeft.toString().padStart(2, "0")}
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
