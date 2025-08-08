"use client";
import FaqsItem from "@/app/[locale]/[slug]/faqs/faqsItem/FaqsItem";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useState } from "react";
import Icon from "../UI/icon/icon";

const DATA = [
  {
    id: 0,
    questionKey: "howDoesYourServiceWork",
    answerKey: "howDoesYourServiceWorkAnswer"
  },
  {
    id: 1,
    questionKey: "doYouPerformCleaningServicesYourself",
    answerKey: "doYouPerformCleaningServicesYourselfAnswer",
  },
  {
    id: 2,
    questionKey: "howToChooseACleaningCompany",
    answerKey: "howToChooseACleaningCompanyAnswer",
  },
  {
    id: 3,
    questionKey: "howCanMyCompanyJoinYourCatalog",
    answerKey: "howCanMyCompanyJoinYourCatalogAnswer",
  },
  {
    id: 4,
    questionKey: "whatAreTheRequirementsForPartnerCompanies",
    answerKey: "whatAreTheRequirementsForPartnerCompaniesAnswer",
  },
];

export default function QuestionsAnswers() {
  const t = useTranslations();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const rawPhone = t("orCallTheCustomerSupportHotlineAtPhone");

  const normalizePhone = (phone: string) =>
    `tel:${phone.replace(/[^+\d]/g, "")}`;

  const toggleOpen = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="container">
      <div className="flex flex-row py-[100px] tablet:py-5 items-start tablet:flex-col">
        <div className="w-1/2 tablet:w-full mr-[162px]">
          <h2 className="text-[56px] tablet:text-[32px] text-[#1D1F1E] font-semibold pb-[88px] tablet:pb-5">
            {t("answersToFrequentlyAskedQuestions")}.
          </h2>
          <Icon icon={"/star_yellow_icon.svg"} width={65} height={65} className="tablet:w-[44px] tablet:h-[44px]" />
          <h4 className="text-lg text-[#1D1F1E] font-semibold leading-6 pt-8 tablet:text-2xl">
            {t("stillHaveQuestions")}
          </h4>
          <p className="font-base font-normal pt-4 leading-6 tracking-[-0.4%] text-[#646A69]">
            {t("forHelpVisitOurPage")}{" "}
            <Link href={"#"} className="text-[#1A78F2]">
              «{t("contactUs")}»
            </Link>{" "}
            {t("orCallTheCustomerSupportHotlineAt")}{" "}
            <Link href={normalizePhone(rawPhone)} className="text-[#1A78F2]">
              {rawPhone}{" "}
            </Link>
            {t("ourDedicatedTeam")}
          </p>
        </div>
        <div className="w-1/2 tablet:w-full tablet:pt-8">
          <div className="flex flex-col gap-4 pt-2">
            {DATA.map((faq, index) => (
              <FaqsItem
                key={index}
                questionKey={faq.questionKey}
                answerKey={faq.answerKey}
                isOpen={openIndex === index}
                onToggle={() => toggleOpen(index)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
