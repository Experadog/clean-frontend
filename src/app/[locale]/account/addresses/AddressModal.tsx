// "use client";
// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { createAddress } from "@/utils/api";

// const API_URL = "/users/addresses/";
// const AUTH_HEADER = {
//   headers: {
//     Authorization: `Bearer ${localStorage.getItem("access")}`,
//   },
// };

// export default function AddressModal({ isOpen, onClose, editData, refreshAddresses }) {
//   const [formData, setFormData] = useState({
//     city: "",
//     address: "",
//     house_number: "",
//     number_of_apartments: "",
//     entrance_number: "",
//     floor: "",
//     intercom_code: "",
//     additional_information: "",
//   });

//   useEffect(() => {
//     if (editData) {
//       setFormData(editData);
//     }
//   }, [editData]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       if (editData) {
//         await axios.put(`${API_URL}${editData.id}/`, formData, AUTH_HEADER);
//       } else {
//         await createAddress(formData);
//       }
//       refreshAddresses();
//       onClose();
//     } catch (error) {
//       console.error("Ошибка при сохранении адреса", error);
//     }
//   };

//   const handleDelete = async () => {
//     if (!editData) return;
//     try {
//       await axios.delete(`${API_URL}${editData.id}/`, AUTH_HEADER);
//       refreshAddresses();
//       onClose();
//     } catch (error) {
//       console.error("Ошибка при удалении адреса", error);
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
//       <div className="bg-white p-6 rounded-xl w-96">
//         <h2 className="text-xl font-semibold mb-4">
//           {editData ? "Редактировать адрес" : "Добавить новый адрес"}
//         </h2>
//         <form onSubmit={handleSubmit} className="flex flex-col gap-4">
//           <input name="city" value={formData.city} onChange={handleChange} placeholder="Город" className="border p-2 rounded" />
//           <input name="address" value={formData.address} onChange={handleChange} placeholder="Адрес" className="border p-2 rounded" />
//           <input name="house_number" value={formData.house_number} onChange={handleChange} placeholder="Номер дома" className="border p-2 rounded" />
//           <input name="number_of_apartments" value={formData.number_of_apartments} onChange={handleChange} placeholder="Номер квартиры" className="border p-2 rounded" />
//           <input name="entrance_number" value={formData.entrance_number} onChange={handleChange} placeholder="Номер подъезда" className="border p-2 rounded" />
//           <input name="floor" value={formData.floor} onChange={handleChange} placeholder="Этаж" className="border p-2 rounded" />
//           <input name="intercom_code" value={formData.intercom_code} onChange={handleChange} placeholder="Код домофона" className="border p-2 rounded" />
//           <textarea name="additional_information" value={formData.additional_information} onChange={handleChange} placeholder="Дополнительная информация" className="border p-2 rounded" />
//           <div className="flex justify-between mt-4">
//             <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">Отмена</button>
//             {editData && (
//               <button type="button" onClick={handleDelete} className="px-4 py-2 bg-red-500 text-white rounded">Удалить</button>
//             )}
//             <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded">
//               {editData ? "Сохранить" : "Добавить"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }
