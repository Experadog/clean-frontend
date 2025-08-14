import { useEffect } from "react";

type PaginationProps = {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  activeTab: number;
};

export default function Pagination({
  totalPages,
  currentPage,
  onPageChange,
  activeTab,
}: PaginationProps) {
  useEffect(() => {
    onPageChange(0);
  }, [activeTab, onPageChange]);

  if (totalPages === 0) {
    return <></>;
  }

  const maxButtons = 5;
  let startPage = Math.max(0, currentPage - 2);
  const endPage = Math.min(totalPages - 1, startPage + maxButtons - 1);

  if (endPage - startPage < maxButtons - 1) {
    startPage = Math.max(0, endPage - (maxButtons - 1));
  }

  const pages = new Set<number | string>(); // Используем Set, чтобы избежать дубликатов

  pages.add(0); // Первая страница
  if (startPage > 1) pages.add("...");

  for (let i = startPage; i <= endPage; i++) {
    pages.add(i);
  }

  if (endPage < totalPages - 2) pages.add("...");
  pages.add(totalPages - 1); // Последняя страница

  // Вспомогательная функция, чтобы вызвать onPageChange и прокрутить наверх
  const handlePageClick = (page: number) => {
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex justify-end mobile:justify-center space-x-2 pt-4 mobile:mt-5">
      {[...pages].map((page, index) =>
        page === "..." ? (
          <span key={`ellipsis-${index}`} className="px-3 py-1 text-gray-500">
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => handlePageClick(Number(page))}
            className={`px-3 py-1 rounded-[130px] text-black-100 hover:bg-[#E9F3FF] hover:text-[#2F80ED] hover:border hover:border-[#2F80ED] transition duration-300 ${currentPage === page
                ? "bg-[#E9F3FF] text-[#2F80ED] border-[#2F80ED] border"
                : "border border-[#C9C9C9]"
              }`}
          >
            {Number(page) + 1}
          </button>
        )
      )}
    </div>
  );
}
