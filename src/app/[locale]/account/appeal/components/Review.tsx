import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

export const Review = () => {
  const t = useTranslations();

  const categories = [
    t("officeStaffWork"),
    t("workQualityOnSite"),
    t("staffQualification"),
    t("equipmentAndTech"),
    t("priceQualityRatio"),
  ];

  const [rating, setRating] = useState(1);
  const [categoryRatings, setCategoryRatings] = useState(
    Array(categories.length).fill(1)
  );
  const [comment, setComment] = useState("");

  const handleSetRating = (index: number) => {
    setRating(index);
    setCategoryRatings(Array(categories.length).fill(index));
  };

  const handleSetCategoryRating = (index: number, value: number) => {
    const newRatings = [...categoryRatings];
    newRatings[index] = value;
    setCategoryRatings(newRatings);
  };

  return (
    <div className="bg-white rounded-2xl p-6 mb-[375px] max-w-[950px] w-full border mt-8 ml-6 mobile:m-0 mobile:border-none">
      <h2 className="text-[28px] font-semibold mobile:text-lg">
        {t("leaveReview")}
      </h2>
      <p className="text-[#767E8C] text-sm mt-2">
        {t("rateAndLeaveReview")}
      </p>

      <div className="mt-4 flex items-center gap-3 mobile:flex-col mobile:items-start">
        <p className="text-sm font-normal">{t("singleRatingForAll")}</p>
        <div className="flex gap-1 mt-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              onClick={() => handleSetRating(i)}
              className="cursor-pointer"
            >
              {i <= rating ? (
                <Image
                  src="/starTwo.svg"
                  alt="yellow star"
                  width={23}
                  height={22}
                />
              ) : (
                <Image
                  src="/starOne.svg"
                  alt="gray star"
                  width={23}
                  height={22}
                />
              )}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-[40px] flex items-center gap-[20px] mobile:flex-col mobile:items-start">
        {categories.map((category, idx) => (
          <div key={idx} className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <Image
                src="/cleanBottle.svg"
                alt="bottle"
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <p className="text-[#727272] font-medium text-sm w-[159px]">
                {category}
              </p>
            </div>

            <div>
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    onClick={() => handleSetCategoryRating(idx, i)}
                    className="cursor-pointer"
                  >
                    {i <= categoryRatings[idx] ? (
                      <Image
                        src="/starTwo.svg"
                        alt="yellow star"
                        width={23}
                        height={22}
                      />
                    ) : (
                      <Image
                        src="/starOne.svg"
                        alt="gray star"
                        width={23}
                        height={22}
                      />
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <p className="text-[#1B1C1F] font-normal text-sm">{t("describeYourReview")}</p>
        <textarea
          className="w-full border border-gray-300 rounded-lg p-2 mt-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
          placeholder={t("write")}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

      <div className="mt-6 flex justify-end gap-3 mobile:flex-col mobile:justify-center mobile:items-center">
        <button
          onClick={() => setComment("")}
          className="border border-[#000000] px-[62px] py-[19px] rounded-[188px] hover:bg-[#4F4F4F] hover:text-white transition duration-200 mobile:[px-42px] mobile:py-[10px]"
        >
          {t("cancel")}
        </button>
        <button
          onClick={() => {
            console.log(comment);
            setComment("");
          }}
          className="border border-[#000000] px-[62px] py-[19px] rounded-[188px] hover:bg-[#4F4F4F] hover:text-white transition duration-200 mobile:[px-42px] mobile:py-[10px]"
        >
          {t("publish")}
        </button>
      </div>
    </div>
  );
};