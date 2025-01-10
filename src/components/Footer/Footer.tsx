"use client";
import React from "react";
import Icon from "../UI/icon/icon";
import { usePathname } from "@/i18n/routing";

export default function Footer() {
  const pathName = usePathname();
  console.log(pathName === "/reservation/");

  if (pathName.includes("reservation")) return null;

  return (
    <footer className="flex flex-col mt-10 bg-footer">
      <div className="container">
        <div className="flex flex-row justify-between pt-[64px] pb-10 mobile:flex-col gap-6">
          <ul className="flex flex-col justify-start gap-3 w-1/3">
            <h2 className="text-base text-black-100 font-medium">Поддержка</h2>
            <li className="text-sm text-gray-700">Help Center</li>
            <li className="text-sm text-gray-700">Safety information</li>
            <li className="text-sm text-gray-700">Cancellation options</li>
            <li className="text-sm text-gray-700">Our COVID-19 Response</li>
          </ul>
          <ul className="flex flex-col gap-3 w-1/3">
            <h2 className="text-base text-black-100 font-medium">Community</h2>
            <li className="text-sm text-gray-700">
              Airbnb.org: disaster relief housing
            </li>
            <li className="text-sm text-gray-700">Support: Afghan refugees</li>
            <li className="text-sm text-gray-700">
              Celebrating diversity & belonging
            </li>
            <li className="text-sm text-gray-700">Combating discriminatinon</li>
          </ul>
          <ul className="flex flex-col justify-start gap-3 w-1/3">
            <h2 className="text-base text-black-100 font-medium">About</h2>
            <li className="text-sm text-gray-700">Newsroom</li>
            <li className="text-sm text-gray-700">Learn about new features</li>
            <li className="text-sm text-gray-700">Letter from our founders</li>
            <li className="text-sm text-gray-700">Careers</li>
          </ul>
        </div>

        <div className=" flex flex-row border-t pt-10 pb-10 justify-between mobile:flex-col">
          <ul className="flex flex-row gap-4 mobile:flex-col">
            <li className="text-sm text-gray-700">
              © 2024 Clean тейлоо кызматы, Inc.
            </li>
            <li className="text-sm text-gray-700">
              Политика Конфиденциальности
            </li>
            <li className="text-sm text-gray-700">Условия использования</li>
          </ul>
          <ul className="flex flex-row gap-3">
            <li className="flex flex-row">
              <span className="flex flex-row gap-3">
                <Icon icon={"/globe.svg"} width={24} height={24} />
                <p className="text-[#4B5563]">Русский</p>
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
