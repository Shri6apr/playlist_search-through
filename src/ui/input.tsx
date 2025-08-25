import React from 'react';

/**
 * @interface InputProps
 * @extends React.InputHTMLAttributes<HTMLInputElement>
 */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

/**
 * Custom Input field with an updated design.
 */
export const Input: React.FC<InputProps> = (props) => {
  return (
    <input
      {...props}
      className={`w-full p-2 border rounded-lg transition-all duration-300 border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FB9E3A] ${props.className || ''}`}
    />
  );
};
