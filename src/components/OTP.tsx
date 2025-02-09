import React, { FormEvent, useState } from "react";
import Image from "next/image";
import { api } from "@/app/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

type OtpType = {
    otpModal: boolean;
    setOtpModal: (val: boolean) => void;
};

export default function OTP({ otpModal, setOtpModal }: OtpType) {
    const [otp, setOtp] = useState(Array(6).fill(""));
    const [error, setError] = useState(false);
    const queryClient = useQueryClient();
    const t = useTranslations();

    const { mutate } = useMutation({
        mutationKey: ["otp"],
        mutationFn: () =>
            api.post("/users/activate/otp/", { code: otp.join("") }),
        onSuccess: (data) => {
            queryClient.invalidateQueries({
                queryKey: ["user-me"],
            });
            localStorage.setItem("access", data.data.access);
            setOtpModal(false);
            setOtp(Array(6).fill(""));
            setError(false);
        },
    });

    const onOTPCodeSend = (e: FormEvent<HTMLElement>) => {
        e.preventDefault();
        mutate();
    };

    const onResendPhoneNumber = (value: string) => {
        api.post("/users/login/", {
            phone: value.slice(1),
        })
            .then(() => {
                setOtpModal(true);
                localStorage.removeItem("phoneNumber");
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
                    document.getElementById(
                        `otp-input-${index + 1}`
                    ) as HTMLElement
                ).focus();
            }
        }
    };

    const handleBackspace = (index: number) => {
        if (otp[index] === "") {
            if (index > 0) {
                (
                    document.getElementById(
                        `otp-input-${index - 1}`
                    ) as HTMLElement
                ).focus();
            }
        }
    };

    const isButtonDisabled = otp.some((value) => value === "");

    if (!otpModal) return null;

    return (
        <div className="w-full h-full fixed top-0 backdrop-brightness-75 backdrop-blur-md flex justify-center items-center z-20">
            <div className="relative min-w-[406px] tablet:min-w-full bg-white rounded-[24px] tablet:rounded-none justify-center flex flex-col tablet:w-full tablet:h-full items-center shadow px-8 py-6 gap-3">
                <button
                    onClick={() => setOtpModal(false)}
                    className="absolute right-5 top-5 hover:bg-gray rounded-full"
                >
                    <Image
                        src={"/clear_icon.svg"}
                        width={32}
                        height={32}
                        alt={"ss"}
                    />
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
                        {t('enterCode')}
                    </h2>
                    <p className="text-base text-gray text-center text-[#666666CC]">
                        {t('weSentAnSMS')}{" "}
                        {localStorage.getItem("phoneNumber")}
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
                                    handleChange(
                                        (e.target as HTMLInputElement).value,
                                        index
                                    )
                                } // Cast to HTMLInputElement
                                onKeyDown={(e) => {
                                    if (e.key === "Backspace") {
                                        handleBackspace(index);
                                    }
                                }}
                                inputMode="numeric"
                                className={`w-14 h-14 text-center text-[28px] text-[#000000] outline-none ${
                                    error ? "border-red" : "border-border_input"
                                } font-medium rounded-[15px] border focus:border-black active:border-b-gray-200`}
                            />
                        ))}
                    </div>
                    {error ? (
                        <p className="text-red text-base font-normal text-center">
                            {t('wrongCode')}
                        </p>
                    ) : null}

                    <button
                        disabled={isButtonDisabled}
                        className="bg-blue-100 opacity-75 text-white text-lg rounded-[40px] w-full py-3 disabled:bg-disabled hover:bg-sky-hover transition duration-300"
                    >
                        {t('signIn')}
                    </button>
                    <div className="flex justify-center items-center">
                        <button
                            className="text-base"
                            onClick={() =>
                                onResendPhoneNumber(
                                    localStorage.getItem(
                                        "phoneNumber"
                                    ) as string
                                )
                            }
                        >
                            {t('sendCodeAgain')}
                        </button>
                        <span className="text-blue px-2">00:20</span>
                    </div>
                </form>
            </div>
        </div>
    );
}
