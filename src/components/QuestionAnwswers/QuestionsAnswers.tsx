"use client";
import FaqsItem from "@/app/[locale]/[slug]/faqs/faqsItem/FaqsItem";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useState } from "react";
import Icon from "../UI/icon/icon";

const DATA = [
  {
    id: 0,
    question_ru: "Что такое зеленая энергия?",
    question_en: "What is green energy?",
    question_ky: "Жашыл энергия деген эмне?",
    answer_ru:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",

    answer_en:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",

    answer_ky:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",
  },
  {
    id: 1,
    question_ru: "What is green energy?",
    question_en: "What is green energy?",
    question_ky: "What is green energy?",
    answer_ru:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",

    answer_en:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",

    answer_ky:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",
  },
  {
    id: 2,
    question_ru: "What is green energy?",
    question_en: "What is green energy?",
    question_ky: "What is green energy?",
    answer_ru:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",

    answer_en:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",

    answer_ky:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",
  },
  {
    id: 3,
    question_ru: "What is green energy?",
    question_en: "What is green energy?",
    question_ky: "What is green energy?",
    answer_ru:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",

    answer_en:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",

    answer_ky:
      "We provide a range of green energy solutions, including solar power systems, wind turbines, energy-efficient appliances, and smart home technologies to enhance energy sustainability.",
  },
];

export default function QuestionsAnswers() {
  const t = useTranslations();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleOpen = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="container">
      <div className="flex flex-row py-[100px] tablet:py-16 items-start tablet:flex-col">
        <div className="w-1/2 tablet:w-full mr-[162px]">
          <h2 className="text-[56px] tablet:text-[32px] text-[#1D1F1E] font-semibold pb-[88px] tablet:pb-5 leading-[68px]">
            {t("answersToFrequentlyAskedQuestions")}.
          </h2>
          <Icon icon={"/star_yellow_icon.svg"} width={44} height={44} />
          <h4 className="text-lg text-[#1D1F1E] font-semibold leading-6 pt-8 tablet:text-2xl">
            {t("stillHaveQuestions")}?
          </h4>
          <p className="font-base font-normal pt-4 leading-6 tracking-[-0.4%] text-[#646A69]">
            {t("forHelpVisitOurPage")}{" "}
            <Link href={"#"} className="text-[#1A78F2]">
              «{t("contactUs")}»
            </Link>{" "}
            {t("orCallTheCustomerSupportHotlineAt")}
            <Link href={"#"} className="text-[#1A78F2]">
              +996777663366
            </Link>
            . {t("ourDedicatedTeam")}.
          </p>
        </div>
        <div className="w-1/2 tablet:w-full tablet:pt-8">
          <div className="flex flex-col gap-4 pt-2">
            {DATA.map((faq, index) => {
              return (
                <FaqsItem
                  key={index}
                  {...faq}
                  isOpen={openIndex === index}
                  onToggle={() => toggleOpen(index)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
