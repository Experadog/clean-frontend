import React from "react";

interface InputProps {
  label?: string;
  name: string;
  value: string | number | null;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  errors?: Record<string, boolean>;
  type?: "text" | "number" | "tel";
  inputMode?: "numeric" | "decimal" | "text" | "tel" | "email";
  style?: React.CSSProperties;
}

export const Input: React.FC<InputProps> = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  disabled,
  errors = {},
  type = "text",
  inputMode,
  style,
}) => {
  return (
    <div className="mb-2">
      {label && (
        <label className="block mb-1 text-sm font-normal text-[#1B1C1F]">
          {label}
        </label>
      )}

      <input
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`border p-2 w-full rounded-[10px] text-sm mt-1 ${
          errors[name] ? "border-[#D92D20]" : ""
        }`}
        inputMode={inputMode}
        style={style}
      />
      {errors[name] && (
        <p className="text-[#D92D20] text-[10px]">Обязательно к заполнению</p>
      )}

      {/* Добавление стилей для скрытия стрелок */}
      <style jsx>{`
        input[type="number"]::-webkit-outer-spin-button,
        input[type="number"]::-webkit-inner-spin-button {
          display: none;
        }
      `}</style>
    </div>
  );
};
