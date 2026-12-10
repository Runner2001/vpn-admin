import type React from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
  description: string;
}

/**
 * Dashboard KPI summary card.
 */
export function StatCard({ title, value, icon: Icon, color, description }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-2">{value}</h3>
        </div>

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-4">{description}</p>
    </div>
  );
}
