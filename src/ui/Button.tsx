// src/ui/Button.tsx
import React from "react";

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  onClick, 
  className = "", 
  disabled = false,
  type = "button"
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        px-4 py-2 rounded-lg font-medium transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        flex items-center
        ${disabled 
          ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
          : 'bg-blue-500 text-white hover:bg-blue-600 focus:ring-blue-500'
        }
        ${className}
      `}
    >
      {children}
    </button>
  );
};

export default Button;