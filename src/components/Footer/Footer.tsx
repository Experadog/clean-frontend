import React from "react";
import Icon from "../UI/icon/icon";

export default function Footer() {
  return (
    <footer className="flex flex-col mt-10 bg-footer">
      <div className="container">
        <div className="flex flex-row justify-between pt-10 pb-10 mobile:flex-col gap-5">
          <ul className="flex flex-col gap-3">
            <h2 className="text-base text-black-100 font-medium">Компания</h2>
            <li className="text-sm text-gray-700">Logo</li>
          </ul>
          <ul className="flex flex-col gap-3">
            <h2 className="text-base text-black-100 font-medium">Компания</h2>
            <li className="text-sm text-gray-700">Услуги</li>
            <li className="text-sm text-gray-700">Вопросы</li>
          </ul>
          <ul className="flex flex-col gap-3">
            <h2 className="text-base text-black-100 font-medium">Контакты</h2>
            <li className="text-sm text-gray-700">+996 777-090-098</li>
            <li className="text-sm text-gray-700">clenaingcompany@gmail.com</li>
            <li className="text-sm text-gray-700">на карте</li>
          </ul>
        </div>

        <div className=" flex flex-row border-t pt-10 pb-10 justify-between mobile:flex-col">
          <ul className="flex flex-row gap-4 mobile:flex-col">
            <li className="text-sm text-gray-700">
              © 2024 Clean тейлоо кызматы, Inc.
            </li>
            <li className="text-sm text-gray-700">
              Политика Конфиденциальность
            </li>
            <li className="text-sm text-gray-700">Условия использования</li>
          </ul>
          <ul className="flex flex-row gap-3">
            <li className="flex flex-row">
              <span className="flex flex-row gap-3">
                <Icon icon={"/globe.svg"} width={24} height={24} />
                <p>Русский</p>
              </span>
            </li>
            <li>
              <Icon icon={"/facebook_icon.svg"} width={24} height={24} />
            </li>
            <li>
              <Icon icon={"/twitter_icon.png"} width={24} height={24} />
            </li>
            <li>
              <Icon icon={"/instagram_icon.svg"} width={24} height={24} />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
