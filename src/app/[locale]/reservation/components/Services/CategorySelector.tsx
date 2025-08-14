import { CategoryType } from "@/app/[locale]/cleaning-companies/types";
import Icon from '@/components/UI/icon/icon';
import { Locale } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import React from 'react';

interface CategorySelectorProps {
    categories: CategoryType[]; // Массив категорий
    selectedCategoryId: number | null; // Выбранная категория
    onSelectCategory: (id: number) => void; // Функция для установки выбранной категории
}

const CategorySelector: React.FC<CategorySelectorProps> = ({
    categories,
    selectedCategoryId,
    onSelectCategory,
}) => {
    const params = useParams();
    const currentLocale = params.locale as Locale
    return (
        <div className="flex flex-row gap-6 mb-8 mt-3 snap-x" style={{ overflow: 'auto', width: '100%' }}>
            {categories.map((category: CategoryType) => (
                <div
                    key={category.id}
                    onClick={() => onSelectCategory(category.id)}
                    className={`${
                        category.id === selectedCategoryId
                            ? "bg-[#E9F4FE] border border-[#0162DD]"
                            : "bg-white border border-white"
                    } cursor-pointer rounded-[7px] w-1/6 tablet:w-[20%] mobile:w-[180px] flex flex-col justify-center gap-3 items-center px-9 py-6`}
                >
                    <Icon icon={category.icon} width={44} height={44} className="h-11 w-11" />
                    <h4 className="text-[#000000] font-medium text-center">
                        {category[`name_${currentLocale}`] ?? category.name_ky}
                    </h4>
                </div>
            ))}
        </div>
    );
};

export default CategorySelector;
