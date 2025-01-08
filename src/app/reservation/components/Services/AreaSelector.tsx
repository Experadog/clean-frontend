import React from "react";

interface AreaSelectorProps {
    area: number | null;
    setArea: (val: number | null) => void;
}

const AREAS = [40, 50, 60, 70, 80, 90, 100, 110, 120];

const AreaSelector: React.FC<AreaSelectorProps> = ({ area, setArea }) => {
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setArea(value === "" ? 0 : Number(value)); // Преобразуем null в 0
    };

    return (
        <div className="flex flex-row tablet:flex-wrap mobile:flex-wrap pt-3 gap-2">
            {AREAS.map((item) => (
                <div
                    key={item}
                    onClick={() => setArea(item)}
                    className={`flex w-[8%] tablet:w-[15%] mobile:w-[30%] h-[50px] justify-center text-[#767E8C] cursor-pointer py-[14px] px-4 ${
                        item === area
                            ? "bg-[#E9F4FE] border border-[#0162DD]"
                            : "bg-white border border-[#E0E5ED]"
                    } rounded-[10px]`}
                >
                    {item}
                </div>
            ))}
            <input
                type="number"
                className="bg-white w-0 h-[50px] flex-1 border text-base text-[#767E8C] rounded-[10px] px-4 py-[15.5]"
                placeholder="Другое"
                required
                value={area === null ? "" : area.toString()}
                onChange={handleInputChange}
            />
        </div>
    );
};

export default AreaSelector;
