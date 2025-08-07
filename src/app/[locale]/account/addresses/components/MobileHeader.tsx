import Image from "next/image";
import DescriptionForPages from "../../components/descriptionForPages/DescriptionForPages";

export const MobileHeader = ({ onBack }: { onBack: () => void }) => {
  return (
    <div className="bg-white flex items-center justify-between pt-3 px-3 mobile:border-b mobile:pb-3">
      <div className="flex items-center gap-[10px]">
        <div className="border-r pr-[10px]">
          <button
            className="items-center gap-2 p-2 text-gray-700 mobile:flex hidden"
            onClick={onBack}
          >
            <Image src="/arrowBack.svg" width={24} height={24} alt="ss" />
          </button>
        </div>
        <div className="text-base font-semibold text-[#39434F]">
          <DescriptionForPages descriptionKey="my_addresses" />
        </div>
      </div>
    </div>
  );
};
