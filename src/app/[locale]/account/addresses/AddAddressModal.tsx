"use client";
import { useReservationContext } from "@/Context/ReservationContext";
import { useTranslations } from "use-intl";
import { AddressData, CityItemType } from "../../reservation/types";

type AddAddressModalProps = {
  isOpen: boolean;
  onClose: () => void;
  addressData: AddressData;
  cityes: CityItemType[];
  handleSubmit: (e: React.FormEvent) => void;
  handleChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
};

export default function AddAddressModal({
  handleSubmit,
  isOpen,
  onClose,
  addressData,
  cityes,
  handleChange,
}: AddAddressModalProps) {
  const t = useTranslations();
  const { isMobile } = useReservationContext();

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 ${
        isMobile ? "h-[100vh]" : "h-screen"
      }`}
    >
      <div className="bg-white z-20 rounded-[16px] border w-full max-w-[700px] h-[90vh] mobile:max-h-[100vh] flex flex-col">
        <div className="p-[32px] mobile:py-0 overflow-y-auto flex-1">
          <h2 className="text-xl font-semibold mb-4">{t("addNewAddress")}</h2>
          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <div className="flex flex-row flex-wrap gap-3 md:flex-nowrap">
              <div
                className="flex flex-col gap-2 city"
                style={{ width: isMobile ? "100%" : "auto" }}
              >
                <label className="text-sm font-normal">{t("city")}</label>
                <select
                  className="bg-[#FFFFFF] h-[56px] border border-[#E0E5ED] py-[15px] px-[18px] text-base text-[#767E8C] rounded-[10px]"
                  name="city"
                  onChange={handleChange}
                  value={addressData.city}
                >
                  <option value="0">{t("selectCity")}</option>
                  {Array.isArray(cityes) &&
                    cityes.map((city: CityItemType) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="flex flex-col flex-1 gap-2">
                <label className="text-sm font-normal">{t("address")}</label>
                <input
                  type="text"
                  name="address"
                  onChange={handleChange}
                  className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                  placeholder={t("address")}
                />
              </div>
            </div>

            <div className="flex flex-row justify-between flex-wrap gap-3">
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-sm font-normal">
                  {t("houseNumber")}{" "}
                </label>
                <input
                  type="text"
                  name="house_number"
                  onChange={handleChange}
                  className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                  placeholder={t("houseNumber")}
                />
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-sm font-normal">
                  {t("apartmentNumber")}
                </label>
                <input
                  type="number"
                  min="0"
                  onChange={handleChange}
                  name="number_of_apartments"
                  className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                  placeholder={t("apartmentNumber")}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 laptop:grid-cols-1 justify-between gap-3">
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-sm font-normal">
                  {t("entranceNumber")}
                </label>
                <input
                  type="number"
                  min="0"
                  name="entrance_number"
                  onChange={handleChange}
                  className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                  placeholder={t("entranceNumber")}
                />
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-sm font-normal">{t("floor")}</label>
                <input
                  name="floor"
                  type="number"
                  min="0"
                  onChange={handleChange}
                  className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                  placeholder={t("floor")}
                />
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-sm font-normal">
                  {t("intercomode")}
                </label>
                <input
                  type="number"
                  min="0"
                  name={"intercom_code"}
                  onChange={handleChange}
                  className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                  placeholder={t("intercomode")}
                />
              </div>
            </div>
            <div className="flex flex-row flex-wrap justify-between gap-3">
              <div className="flex flex-col gap-2 flex-1">
                <div className="flex flex-col gap-2">
                  <h2 className="text-[#000000] font-base text-xl">
                    {t("additionalInformation")}
                  </h2>
                </div>
                <label className="text-sm font-normal">
                  {t("canYouProvideAdditional")}
                </label>
                <textarea
                  name="additional_information"
                  onChange={(e) => handleChange(e)}
                  className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px] resize-none"
                  placeholder={t("includeNotesHere")}
                  rows={4}
                />
              </div>
            </div>

            <div className="flex justify-between mt-4">
              <button
                type="button"
                onClick={onClose}
                style={{
                  borderColor: "black",
                  borderWidth: "1px",
                  borderStyle: "solid",
                }}
                className="px-8 py-3 text-black rounded-full"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                className="px-10 py-3 bg-[#1A78F2] text-white rounded-full"
              >
                {t("add")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
