import { ReactNode } from "react";

export interface TagPillProps { children: ReactNode; isActive?: boolean; onClick?: () => void }
export function TagPill({ children, isActive, onClick }: TagPillProps) {
  return (
    <button onClick={onClick} className={`rounded-full px-3 py-1 text-xs ${isActive ? "bg-black text-white" : "bg-gray-200"}`}>
      {children}
    </button>
  );
}


