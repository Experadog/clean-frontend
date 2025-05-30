import React from "react";

const SomCurrencyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg
        width="1.1em"
        height="1.1em"
        viewBox="0 0 75 75"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ verticalAlign: "middle" }}
        {...props}
    >
        <path
            d="M44 16 A19 20 0 1 0 44 48"
            stroke="currentColor"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
        />
        <line
            x1="12"
            y1="62"
            x2="50"
            y2="62"
            stroke="currentColor"
            strokeWidth="6"
        />
    </svg>
);

export default SomCurrencyIcon;
