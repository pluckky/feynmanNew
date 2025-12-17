import React from "react";

interface PercentageBarProps {
  percentage: number;
}

export const PercentageBar: React.FC<PercentageBarProps> = ({ percentage }) => {
  return (
    <div className="w-full bg-[#222] rounded-lg h-6 relative overflow-hidden border border-[#2a2a2a]">
      <div
        className="h-full bg-gradient-to-r from-[#C4F042] to-[#B4D9FF] transition-all duration-500"
        style={{ width: `${percentage}%` }}
      />
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white">
        {percentage.toFixed(1)}%
      </span>
    </div>
  );
};
