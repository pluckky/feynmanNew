import React from "react";

interface AccuracyBarProps {
  accuracy: number; // 0-100
}

export const AccuracyBar: React.FC<AccuracyBarProps> = ({ accuracy }) => {
  return (
    <div className="w-full bg-[#222] rounded h-4 mt-2 mb-2">
      <div
        className="h-4 rounded bg-[#C4F042] transition-all duration-300"
        style={{ width: `${accuracy}%` }}
      />
      <span className="text-xs text-white ml-2">Accuracy: {accuracy.toFixed(1)}%</span>
    </div>
  );
};
