"use client";
import Icon from "@/components/UI/icon/icon";
import { useParams } from "next/navigation";
import { CategoryChildren, CategoryType } from "../../types";

export default function CategoryItem({
  onChangeSubcategory,
  onChangeCategory,
  subcategoryId,
  categoryId,
  id,
  name_ru,
  name_ky,
  name_en,
  children,
  icon,
  openedCategoryId,
  setOpenedCategoryId,
}: CategoryType & {
  onChangeCategory: (id: number) => void;
  onChangeSubcategory: (id: number) => void;
  categoryId: number | null;
  subcategoryId: number | null;
  openedCategoryId: number | null;
  setOpenedCategoryId: (id: number | null) => void;
}) {
  const params = useParams();
  const currentLocale = (params.locale as string) || "ky";

  const isOpen = openedCategoryId === id;

  const getCategoryName = () => {
    switch (currentLocale) {
      case "ru": return name_ru;
      case "en": return name_en;
      default: return name_ky;
    }
  };

  const handleSelectCategory = () => {
    onChangeCategory(id);
  };

  const handleToggleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!children?.length) return;

    setOpenedCategoryId(isOpen ? null : id);
  };

  return (
    <li className={`flex flex-col gap-5 leading-[21.99px] text-[18px] text-black-100 ${isOpen ? "font-normal" : "font-medium"}`}>
      <div className="flex flex-row justify-between items-center">
        {/* клик по тексту — фильтрует */}
        <button
          type="button"
          onClick={handleSelectCategory}
          className={`flex items-center gap-1 text-left hover:opacity-80 ${categoryId === id ? "font-bold text-blue-500" : ""}`}
        >
          <Icon icon={icon} width={16} height={16} />
          {getCategoryName()}
        </button>

        {/* клик по стрелке — только раскрыть/свернуть */}
        {children?.length ? (
          <button
            type="button"
            onClick={handleToggleOpen}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Свернуть" : "Развернуть"}
            className="p-1 rounded hover:bg-[#F3F3F3] transition"
          >
            <Icon
              icon="/chevron-right.svg"
              width={16}
              height={16}
              className={`transition-transform ${isOpen ? "rotate-90" : ""}`}
            />
          </button>
        ) : null}
      </div>

      {isOpen && children?.length ? (
        <ul className="pl-6">
          {children.map((service: CategoryChildren) => (
            <li className="flex flex-row items-center font-normal text-lg text-black-100 leading-5 py-1" key={service.id}>
              <label className="flex gap-3 cursor-pointer">
                <input
                  type="radio"
                  value={service.id}
                  checked={Number(subcategoryId) === service.id}
                  onChange={(e) => onChangeSubcategory(Number(e.target.value))}
                />
                <span>{service[`name_${currentLocale}` as keyof CategoryChildren] ?? service.name_ky}</span>
              </label>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}