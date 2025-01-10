import React from "react";
import Icon from "../UI/icon/icon";
import { Link } from "@/i18n/routing";
import FaqsItem from "@/app/[locale]/[slug]/faqs/faqsItem/FaqsItem";

const DATA = [
  {
    queston: "What is green energy?",
    answer:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",
  },
  {
    queston: "What is green energy?",
    answer:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",
  },
  {
    queston: "What is green energy?",
    answer:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",
  },
  {
    queston: "What is green energy?",
    answer:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",
  },
];
export default function QuestionsAnswers() {
  return (
    <div className="container">
      <div className="flex flex-row py-[100px] tablet:py-16 items-start tablet:flex-col">
        <div className="w-1/2 tablet:w-full mr-[162px]">
          <h2 className="text-[56px] tablet:text-[32px] text-[#1D1F1E] font-semibold pb-[88px] tablet:pb-5 leading-[68px]">
            Ответы на часто задаваемые вопросы.
          </h2>
          <Icon
            style="tablet:w-[44px] h-[44px]"
            icon={"/star_yellow_icon.svg"}
            width={65}
            height={65}
          />
          <h4 className="text-lg text-[#1D1F1E] font-semibold leading-6 pt-8 tablet:text-2xl">
            Остались вопросы?
          </h4>
          <p className="font-base font-normal pt-4 leading-6 tracking-[-0.4%] text-[#646A69]">
            Для получения помощи посетите нашу страницу{" "}
            <Link href={"#"} className="text-[#1A78F2]">
              «Связаться с нами»
            </Link>{" "}
            или позвоните на горячую линию поддержки клиентов по телефону
            <Link href={"#"} className="text-[#1A78F2]">
              +996777663366
            </Link>
            . Наша преданная своему делу команда готова помочь вам на пути к
            более экологичному и устойчивому будущему.
          </p>
        </div>
        <div className="w-1/2 tablet:w-full tablet:pt-8">
          <div className="flex flex-col gap-4 pt-2">
            {DATA.map((item, key) => {
              return (
                <FaqsItem
                  key={key}
                  answer={item.answer}
                  question={item.queston}
                  shadow={true}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
