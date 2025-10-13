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
    const [inputValue, setInputValue] = useState(area?.toString() ?? "");

    const debouncedSetArea = useCallback(
        debounce((val: number | null) => {
            setArea(val);
        }, 500),
        [setArea]
    );

    useEffect(() => {
        // только если новое значение area !== текущему inputValue
        const parsedInput = parseInt(inputValue, 10);
        if (
            (area === null && inputValue !== "") ||
            (area !== null && parsedInput !== area)
        ) {
            setInputValue(area?.toString() ?? "");
        }
    }, [area]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^\d*$/.test(value)) {
            setInputValue(value);
            const numeric = value === "" ? null : parseInt(value, 10);
            debouncedSetArea(numeric);
        }
    };

    const increment = () => {
        const current = parseInt(inputValue, 10) || 0;
        const newValue = current + 1;
        setInputValue(newValue.toString());
        debouncedSetArea(newValue);
    };

    const decrement = () => {
        const current = parseInt(inputValue, 10) || 0;
        const newValue = Math.max(current - 1, 0);
        setInputValue(newValue.toString());
        debouncedSetArea(newValue);
    };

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
                    } text-base text-${
                        isFirstCategory ? "[#767E8C]" : "black"
                    } text-center outline-none rounded-[10px] appearance-none
  border-none
  [&::-webkit-inner-spin-button]:appearance-none
  [&::-webkit-outer-spin-button]:appearance-none
  [&::-webkit-inner-spin-button]:m-0
  [&::-webkit-outer-spin-button]:m-0`}
                    placeholder={isFirstCategory ? "Введите площадь" : ""}
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") e.preventDefault();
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
