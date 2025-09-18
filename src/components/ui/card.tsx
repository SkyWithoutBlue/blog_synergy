import { ReactNode } from "react";

export interface CardProps { children: ReactNode; className?: string }
export function Card({ children, className }: CardProps) {
  return <div className={`card ${className ?? ""}`}>{children}</div>;
}

export interface CardHeaderProps { title: string; subtitle?: string; actions?: ReactNode }
export function CardHeader({ title, subtitle, actions }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
      <div>
        <h3 className="text-lg font-medium leading-tight">{title}</h3>
        {subtitle ? <p className="text-sm opacity-70">{subtitle}</p> : null}
      </div>
      {actions}
    </div>
  );
}

export interface CardContentProps { children: ReactNode }
export function CardContent({ children }: CardContentProps) {
  return <div className="px-5 py-4">{children}</div>;
}


