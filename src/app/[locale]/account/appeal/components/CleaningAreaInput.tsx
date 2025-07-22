"use client";

import { useEffect, useState } from "react";

type CleaningAreaInputProps = {
  label: string;
  cleaningArea: number;
  price: number;
  className?: string;
};

export const CleaningAreaInput = ({
  label,
  cleaningArea,
  price,
  className = "",
}: CleaningAreaInputProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newValue, setNewValue] = useState(cleaningArea.toString());

  useEffect(() => {
    if (!isExpanded) {
      setNewValue(cleaningArea.toString());
    }
  }, [cleaningArea, isExpanded]);

  const totalSum = Math.round(price * Number(newValue) || 0);


  return (
    <div className={`w-[33%] flex flex-col gap-2 relative ${className}`}>
      <div className="flex justify-between">
        <label className="text-sm text-[#767E8C]">{label}</label>
        <span className="text-sm text-[#949393]">{price}cом/m²</span>
      </div>

      <div className="flex items-center justify-between border px-3 py-2 rounded-lg text-black bg-white">
        <div className="flex">
          <span>{cleaningArea} m²=</span>
          <div>{totalSum} сом</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`p-2 rounded-full ${isExpanded ? "bg-[#91A2B6]" : "bg-gray-100"
              }`}
          >
          </button>
        </div>
      </div>
    </div>
  );
};
