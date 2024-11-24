import React, { FormEvent, useState } from "react";
import Modal from "../UI/Modal/Modal";
import { api } from "@/app/axios";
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

  const onChangePhoneNumber = async (value: string) => {
    await setUserData((prev) => ({ ...prev, phone: value }));
    await localStorage.setItem("phoneNumber", value);
  };

  return (
    <Modal isVisible={isVisible} setIsVisible={setIsVisible}>
      <div className="flex  flex-col gap-4 my-5">
        <div className="py-3">
          <h2 className="text-2xl text-center">Регистрация</h2>
          <p className="text-base text-gray text-center font-medium">
            Полный доступ ко всем компаниям
          </p>
        </div>
        <form onSubmit={onRegistrationSubmit} className="flex  flex-col gap-4">
          <input
            type="text"
            value={userData.first_name}
            className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
            placeholder="Имя"
            required
            onChange={(e) =>
              setUserData((prev) => ({ ...prev, first_name: e.target.value }))
            }
          />
          <input
            type="text"
            value={userData.last_name}
            className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
            placeholder="Фамилия"
            required
            onChange={(e) =>
              setUserData((prev) => ({ ...prev, last_name: e.target.value }))
            }
          />
          <input
            type="tel"
            value={userData.phone}
            className="border border-border_input rounded-xl py-3 px-5 placeholder-gray text-black-100 text-base"
            placeholder="+996"
            required
            onChange={async (event) => {
              let inputValue = event.target.value;
              if (!inputValue.startsWith("+996")) {
                inputValue = "+996" + inputValue.replace(/^\+?996?/, "");
              }
              onChangePhoneNumber(inputValue);
            }}
          />
          <button
            type="submit"
            className="button rounded-[40px] text-lg  py-3 bg-blue-100 text-white disabled:bg-disabled"
            disabled={false}
          >
            Продолжить
          </button>
          <div>
            {/* {error ? <p>{error}</p> : null} */}
            <p className="text-base text-center">
              Используя Clean, вы соглашаетесь с Условиями обслуживания и
              Политикой конфиденциальности.
            </p>
          </div>
        </form>
      </div>
    </Modal>
  );
}
