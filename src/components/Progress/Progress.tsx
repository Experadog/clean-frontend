import React from "react";

export default function Progress() {
  return (
    <div className="bg-[#E0EEFF] mt-[50px]">
      <div className="container mx-auto">
        <div className="grid grid-cols-4 tablet:grid-cols-2 mobile:grid-cols-1 text-center">
          <div className="py-[78px]">
            <h4 className="text-5xl text-[#1D1F1E] font-normal leading-[60px]">
              5,000 Mwh
            </h4>
            <p className="text-base font-normal leading-[26px] text-[#646A69] pt-[16px]">
              Renewable Energy Generated
            </p>
          </div>
          <div className="py-[78px]">
            <h4 className="text-5xl text-[#1D1F1E] font-normal leading-[60px]">
              2,500+
            </h4>
            <p className="text-base font-normal leading-[26px] text-[#646A69] pt-[16px]">
              Renewable Energy Generated
            </p>
          </div>
          <div className="py-[78px]">
            <h4 className="text-5xl text-[#1D1F1E] font-normal leading-[60px]">
              10,000+
            </h4>
            <p className="text-base font-normal leading-[26px] text-[#646A69] pt-[16px]">
              Renewable Energy Generated
            </p>
          </div>
          <div className="py-[78px]">
            <h4 className="text-5xl text-[#1D1F1E] font-normal leading-[60px]">
              15%
            </h4>
            <p className="text-base font-normal leading-[26px] text-[#646A69] pt-[16px]">
              Renewable Energy Generated
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
