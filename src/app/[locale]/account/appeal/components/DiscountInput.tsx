"use client";
import { ServicesType } from "../types";

type DiscountType = "percentage" | "currency" | "none";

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
  const formattedValue =
    discountType === "percentage"
      ? `${discountValue}%`
      : discountType === "currency"
      ? `${discountValue} сом`
      : "-";

  return (
    <div className={`w-full flex flex-col gap-2 relative ${className}`}>
      <label className="text-sm text-[#767E8C]">{label}</label>
      <div className="flex items-center justify-between border px-3 py-2 rounded-lg text-black bg-white">
        <span>{formattedValue}</span>
      </div>
    </div>
  );
};
