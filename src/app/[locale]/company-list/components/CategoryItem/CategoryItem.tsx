"use client";
import Icon from "@/components/UI/icon/icon";
import { useParams } from "next/navigation";
import { CategoryChildren, CategoryType } from "../../types";

export default function CategoryItem({
  onChangeService,
  onChangeCategory,
  serviceId,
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
  onChangeService: (id: number) => void;
  categoryId: number | null;
  serviceId: number | null;
  openedCategoryId: number | null;
  setOpenedCategoryId: (id: number | null) => void;
}) {
  const params = useParams();
  const currentLocale = params.locale || "ky";

  const isOpen = openedCategoryId === id;

  const getCategoryName = () => {
    switch (currentLocale) {
      case "ru":
        return name_ru;
      case "en":
        return name_en;
      default:
        return name_ky;
    }
  };

  const handleCategoryClick = () => {
    onChangeCategory(id);
    if (children?.length) {
      setOpenedCategoryId(isOpen ? null : id);
    }
  };

  return (
    <li
      className={`flex flex-col gap-5 leading-[21.99px] text-[18px] text-black-100 ${isOpen ? "font-normal" : "font-medium"
        } hover:cursor-pointer`}
    >
      <span
        className={`flex flex-row justify-between items-center ${categoryId === id ? "font-bold text-blue-500" : ""
          }`}
        onClick={handleCategoryClick}
      >
        <span className="flex items-center gap-1">
          <Icon icon={icon} width={16} height={16} />
          {getCategoryName()}
        </span>
        {children?.length ? (
          <Icon
            icon="/chevron-right.svg"
            width={16}
            height={16}
            className={`transition-transform ${isOpen ? "rotate-90" : ""}`}
          />
        ) : null}
      </span>

      {isOpen && children?.length ? (
        <ul className="pl-6">
          {children.map((service: CategoryChildren) => (
            <li
              className="flex flex-row items-center font-normal text-lg text-black-100 leading-5 py-1 hover:cursor-pointer"
              key={service.id}
            >
              <label className="flex gap-3">
                <input
                  type="radio"
                  value={service.id}
                  checked={Number(serviceId) === service.id}
                  onChange={(e) => onChangeService(Number(e.target.value))}
                />
                <span>
                  {service[`name_${currentLocale}` as keyof CategoryChildren] ??
                    service.name_ky}
                </span>
              </label>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
