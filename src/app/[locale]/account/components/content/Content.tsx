import { Link } from "@/i18n/routing";
import React from "react";
import { accountSubLink } from "../../utils";

export default function Content() {
  return (
    <div className="flex flex-col gap-3">
      <div className="bg-white rounded-xl w-full h-full flex flex-row justify-between px-5 py-5 items-center">
        <div>
          {accountSubLink.map((item, key) => {
            return (
              <Link
                className="text-[15px] px-2 py-3"
                key={key}
                href={`/account/${item.link}`}
              >
                {item.link}
              </Link>
            );
          })}
        </div>
        <button className="bg-white text-blue-200 border-blue-500 border rounded-[48px] text-base py-2 px-4 hover:bg-blue-200 hover:text-white hover:border-blue-200 transition duration-300">
          Оформить заказ
        </button>
      </div>
      <div className="bg-white rounded-xl">d</div>
    </div>
  );
}
