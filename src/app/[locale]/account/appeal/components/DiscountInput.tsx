"use client";

import { useEffect, useState } from "react";
import { ServicesType } from "../types";

type DiscountType = "percentage" | "currency";

type DiscountInputProps = {
  label: string;
  discountValue: number;
  discountType: DiscountType;
  placeholder?: string;
  className?: string;
  serviceData?: ServicesType;
};

export const DiscountInput = ({
  label,
  discountValue,
  discountType,
  className = "",
}: DiscountInputProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [type, setType] = useState<DiscountType>(discountType);

  useEffect(() => {
    if (!isExpanded) {
      setType(discountType);
    }
  }, [isExpanded, discountValue, discountType]);



  return (
    <div className={`w-[33%] flex flex-col gap-2 relative ${className}`}>
      <label className="text-sm text-[#767E8C]">{label}</label>

      <div className="flex items-center justify-between border px-3 py-2 rounded-lg text-black bg-white">
        <span>
          {discountValue}
          {type === "percentage" ? "%" : "cом"}
        </span>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`p-2 rounded-full ${isExpanded ? "bg-[#91A2B6]" : "bg-gray-100"
            }`}
        >
        </button>
      </div>


    </div>
  );
};
