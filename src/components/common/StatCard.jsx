import React from 'react';

export default function StatCard({ title, value, change, changeType = 'positive', icon: Icon, color = 'blue' }) {
  const colorStyles = {
    blue: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    amber: 'bg-amber-50 text-amber-600 border-amber-200',
    rose: 'bg-rose-50 text-rose-600 border-rose-200',
    cyan: 'bg-cyan-50 text-cyan-600 border-cyan-200',
  };

  const selectedColor = colorStyles[color] || colorStyles.blue;

  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-gray-300">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{title}</p>
        <h3 className="mt-1 text-2xl font-bold text-gray-900">{value}</h3>
        {change && (
          <p className="mt-1.5 flex items-center text-xs">
            <span
              className={`font-semibold ${
                changeType === 'positive' ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {change}
            </span>
            <span className="ml-1 text-gray-500">vs last month</span>
          </p>
        )}
      </div>
      {Icon && (
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${selectedColor}`}>
          <Icon className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}
