import React from "react";

type PaginationProps = {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
};

export default function Pagination({
  totalPages,
  currentPage,
  onPageChange,
}: PaginationProps) {
  return (
    <div className="flex justify-end space-x-2 pt-4">
      {Array.from({ length: totalPages }, (_, i) => (
        <button
          key={i}
          onClick={() => onPageChange(i)}
          className={`px-3 py-1 rounded-[130px] text-black-100 hover:bg-[#E9F3FF] hover:text-[#2F80ED] hover:border hover:border-[#2F80ED] transition duration-300 ${
            currentPage === i ? "bg-[#E9F3FF] text-[#2F80ED] border-[#2F80ED] border" : "border border-[#EDEDED]"
          }`}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}
