"use client";
import { api } from "@/app/axios";
import React, { FormEvent, useState } from "react";
import {useTranslations} from 'next-intl';

type SignInType = {
    setOtpModal: (val: boolean) => void;
    setLoginModal: (val: boolean) => void;
};

export default function SignIn({ setOtpModal, setLoginModal }: SignInType) {
    const t = useTranslations();
    const [userNumber, setUserNumber] = useState("");

    const onSubmut = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        await api
            .post("/users/login/", { phone: userNumber.slice(1) })
            .then(() => {
                setLoginModal(false);
                setOtpModal(true);
            })
            .catch((e) => {
                console.log(e);
            });
    };

    const onChangeUserNumber = async (value: string) => {
        await setUserNumber(value);
        localStorage.setItem("phoneNumber", value);
    };

    return (
        <div className="flex flex-col gap-4 my-5">
            <div className="py-3">
                <h2 className="text-2xl text-center text-[#333333]">{t('signIn')}</h2>
                <p className="text-base text-[#666666CC] text-center font-medium">
                    {t('fullAccessToAllCompanies')}
                </p>
            </div>
            <form onSubmit={onSubmut} className="flex  flex-col gap-4">
                <input
                    type="tel"
                    value={userNumber || "+996"} // Устанавливаем дефолтное значение
                    onChange={(event) => {
                        let inputValue = event.target.value;

                        // Гарантируем, что всегда начинается с +996
                        if (!inputValue.startsWith("+996")) {
                            inputValue =
                                "+996" + inputValue.replace(/^\+?996?/, "");
                        }

                        // Обновляем значение
                        onChangeUserNumber(inputValue);

                        // Устанавливаем курсор после +996
                        const inputElement = event.target;
                        const cursorPosition = inputValue.length;
                        inputElement.setSelectionRange(
                            cursorPosition,
                            cursorPosition
                        );
                    }}
                    className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
                    placeholder="+996"
                    required
                />

                <button
                    type="submit"
                    className="button rounded-[40px] text-lg  py-3 bg-blue-100 text-white disabled:bg-disabled hover:bg-blue-300 transition duration-300"
                    disabled={false}
                >
                    {t('continue')}
                </button>
            </form>
        </div>
    );
}
