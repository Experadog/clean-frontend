import Decrement from "@/app/[locale]/icons/Decrement";
import Increment from "@/app/[locale]/icons/Increment";
import { debounce } from "lodash";
import React, { useEffect, useState, useCallback } from "react";

interface AreaSelectorProps {
    area: number | null;
    setArea: (val: number | null) => void;
    isFirstCategory: boolean;
}

const AREAS = [40, 50, 60, 70, 80, 90, 100, 110, 120];

const AreaSelector: React.FC<AreaSelectorProps> = ({
    area,
    setArea,
    isFirstCategory,
}) => {
    const [inputValue, setInputValue] = useState(
        area !== null ? area.toString() : ""
    );

    const debouncedSetArea = useCallback(
        debounce((value: number | null) => {
            setArea(value);
        }, 500),
        [setArea]
    );

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        if (/^\d*$/.test(value)) {
            setInputValue(value); // UI мгновенно обновляется

            const numericValue = value === "" ? null : parseInt(value, 10);
            debouncedSetArea(numericValue); // только debounced вызов
        }
    };

    const increment = () => {
        setInputValue((prev) => {
            const newValue = (parseInt(prev, 10) || 0) + 1;
            debouncedSetArea(newValue);
            return newValue.toString();
        });
    };

    const decrement = () => {
        setInputValue((prev) => {
            const newValue = Math.max((parseInt(prev, 10) || 0) - 1, 0);
            debouncedSetArea(newValue);
            return newValue.toString();
        });
    };

    useEffect(() => {
        // Изменяем inputValue, только если area изменилось и оно не равно текущему значению inputValue
        if (area !== null && area.toString() !== inputValue) {
            // Убедимся, что новое значение area не является 0
            if (area > 0) {
                setInputValue(area.toString());
            }
        }
    }, [area, inputValue]);

    return (
        <div className="flex flex-row tablet:flex-wrap mobile:flex-wrap gap-2 items-center">
            {isFirstCategory && (
                <>
                    {AREAS.map((item) => (
                        <div
                            key={item}
                            onClick={() => {
                                setInputValue(item.toString());
                                debouncedSetArea(item);
                            }}
                            className={`flex w-[8%] tablet:w-[15%] mobile:w-[30%] h-[50px] justify-center text-[#767E8C] cursor-pointer py-[14px] px-4 ${
                                item === area
                                    ? "bg-[#E9F4FE] border border-[#0162DD]"
                                    : "bg-white border border-[#E0E5ED]"
                            } rounded-[10px]`}
                        >
                            {item}
                        </div>
                    ))}
                </>
            )}
            <div className="flex items-center">
                {!isFirstCategory && (
                    <button type="button" onClick={decrement}>
                        <Decrement />
                    </button>
                )}
                <input
                    type="number"
                    className={`w-[60px] h-[50px] bg-${
                        isFirstCategory ? "white" : "transparent"
                    } border-[#E0E5ED] text-base text-[${
                        isFirstCategory ? "#767E8C" : "#000"
                    }] text-center outline-none rounded-[10px]`}
                    placeholder={`${isFirstCategory ? "Введите площадь" : " "}`}
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                        }
                    }}
                />

                {!isFirstCategory && (
                    <button type="button" onClick={increment}>
                        <Increment />
                    </button>
                )}
            </div>
        </div>
    );
};

export default AreaSelector;
