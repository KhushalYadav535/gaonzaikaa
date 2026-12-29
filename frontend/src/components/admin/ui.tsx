import React from 'react';

/**
 * Shared light-theme Ops Console UI primitives for the Gaon Zaika Admin Panel.
 * Ensures visual consistency across all admin screens (#F6F7F9 canvas, crisp white cards, orange accent).
 */
export const AdminPage: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <div className={`p-4 md:p-7 bg-[#F6F7F9] min-h-screen space-y-6 ${className}`}>{children}</div>;

export const AdminPageHeader: React.FC<{
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, icon, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div className="flex items-center gap-3 min-w-0">
      {icon && (
        <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 text-lg">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight truncate">{title}</h1>
        {subtitle && <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export const AdminCard: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`bg-white rounded-2xl border border-gray-200 shadow-sm ${className}`}>
    {children}
  </div>
);

export const AdminStatTile: React.FC<{
  label: string;
  value: string | number;
  sub?: string;
  tone?: 'slate' | 'orange' | 'emerald' | 'blue' | 'amber' | 'red';
}> = ({ label, value, sub, tone = 'slate' }) => {
  const colorMap: Record<string, string> = {
    slate: 'text-gray-900',
    orange: 'text-orange-600',
    emerald: 'text-emerald-600',
    blue: 'text-blue-600',
    amber: 'text-amber-600',
    red: 'text-red-600',
  };
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <div className="text-xs font-semibold text-gray-500">{label}</div>
      <div className={`text-2xl font-extrabold mt-1 ${colorMap[tone]}`}>{value}</div>
      {sub && <div className="text-[11px] text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
};

export const AdminEmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center space-y-2.5">
    {icon && <div className="text-4xl text-gray-300 flex justify-center">{icon}</div>}
    <h3 className="text-base font-bold text-gray-900">{title}</h3>
    <p className="text-sm text-gray-500 max-w-md mx-auto">{description}</p>
    {action && <div className="pt-2">{action}</div>}
  </div>
);
