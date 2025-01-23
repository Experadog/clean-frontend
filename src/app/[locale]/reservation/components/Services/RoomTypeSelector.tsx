import React from 'react';
import { RoomType } from '../../types'; // Импортируйте тип RoomType из вашего файла с типами
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Locale } from '@/i18n/routing';

interface RoomTypeSelectorProps {
    roomTypes: RoomType[]; // Массив типов помещений
    selectedRoomType: number | null; // Выбранный тип помещения
    setTypeRoom: (type: number) => void; // Функция для установки выбранного типа помещения
}

const RoomTypeSelector: React.FC<RoomTypeSelectorProps> = ({
    roomTypes,
    selectedRoomType,
    setTypeRoom,
}) => {
    const params = useParams();
    const currentLocale = params.locale as Locale
    const t = useTranslations();
    return (
        <div className="flex flex-col">
            <h4 className="text-[#1B1C1F] text-sm font-normal">
                {t('roomType')}
            </h4>
            <div className="grid grid-cols-5 tablet:grid-cols-3 mobile:grid-cols-2 pt-3 gap-2">
                {roomTypes.map((room: RoomType) => (
                    <div
                        key={room.id}
                        onClick={() => setTypeRoom(Number(room.id))}
                        className={`flex flex-1 justify-center cursor-pointer ${
                            room.id === selectedRoomType
                                ? 'bg-[#E9F4FE] border border-[#0162DD]'
                                : 'bg-white border'
                        } rounded-[100px] border border-[#E0E5ED] py-4 px-[42px]`}
                    >
                        {room[`name_${currentLocale}`] ?? room.name_ru}
                    </div>
                ))}
                <input
                    type="text"
                    className="bg-white border text-base text-[#767E8C] rounded-[10px] px-[18px] py-[14px] w-full"
                    placeholder={t('other')}
                    required
                    onChange={(e) => setTypeRoom(Number(e.target.value))}
                />
            </div>
        </div>
    );
};

export default RoomTypeSelector;
