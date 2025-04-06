import React, { useState, useEffect } from "react";
import { editContactApi } from "../../api/api";

interface Contact {
    id: number;
    first_name: string;
    phone: string;
    contact_person: string;
}

interface EditContactPopupProps {
    isOpen: boolean;
    contact: Contact | null;
    onClose: () => void;
    onSave: (contact: Contact) => void;
}

const EditContactPopup: React.FC<EditContactPopupProps> = ({
    isOpen,
    contact,
    onClose,
    onSave,
}) => {
    const [editedContact, setEditedContact] = useState<Contact | null>(null);

    useEffect(() => {
        if (contact) {
            setEditedContact(contact); // Устанавливаем контакт для редактирования
        }
    }, [contact]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (editedContact) {
            const { name, value } = e.target;
            setEditedContact((prev) => ({ ...prev!, [name]: value })); // Обновляем состояние
        }
    };

    const handleSave = async () => {
        if (editedContact) {
            try {
                await editContactApi(editedContact.id, editedContact);
                onSave(editedContact);
                onClose();
            } catch (error) {
                console.error("Ошибка при сохранении изменений", error);
            }
        }
    };

    if (!isOpen || !editedContact) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-xl w-[600px] shadow-lg">
                {" "}
                {/* Увеличиваем ширину модалки */}
                <h3 className="text-2xl font-semibold mb-6">
                    Редактировать контактное лицо
                </h3>{" "}
                {/* Увеличиваем отступ снизу */}
                <div className="flex space-x-6">
                    {" "}
                    <div className="flex-1">
                        <label className="block text-sm font-medium">Имя</label>
                        <input
                            type="text"
                            name="first_name"
                            value={editedContact.first_name}
                            onChange={handleInputChange}
                            className="w-full p-3 border rounded-md border-gray-300"
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-sm font-medium">
                            Контактное лицо
                        </label>
                        <input
                            type="text"
                            name="contact_person"
                            value={editedContact.contact_person}
                            onChange={handleInputChange}
                            className="w-full p-3 border rounded-md border-gray-300"
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-sm font-medium">
                            Телефон
                        </label>
                        <input
                            type="text"
                            name="phone"
                            value={editedContact.phone}
                            onChange={handleInputChange}
                            className="w-full p-3 border rounded-md border-gray-300"
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-between gap-6">
                    <button
                        type="button"
                        onClick={onClose}
                        style={{ borderColor: "black", borderWidth: "1px", borderStyle: "solid" }}
                        className="px-8 py-3 text-black rounded-full"                        >
                        Отмена
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-10 py-3 bg-[#1A78F2] text-white rounded-full"
                    >
                        Cохранить
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditContactPopup;
