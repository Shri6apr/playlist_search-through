// src/ui/skeleton.tsx
import React from 'react';

/**
 * @interface SkeletonProps
 * @property {string} [className] - Optional Tailwind CSS classes to apply to the skeleton for custom styling.
 */
interface SkeletonProps {
  className?: string;
}

/**
 * Skeleton component for displaying loading placeholders.
 * It uses Tailwind CSS classes for basic styling and animate-pulse for a loading effect.
 *
 * @param {SkeletonProps} props - The component props.
 * @returns {JSX.Element} A div element representing the skeleton.
 */
export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    // The animate-pulse class provides the flickering loading animation.
    // bg-gray-200 provides a default background color.
    // rounded ensures rounded corners.
    // The className prop allows for custom width, height, or other styles.
    <div className={`animate-pulse bg-gray-200 rounded ${className}`}></div>
  );
};
