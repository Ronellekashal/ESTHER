"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#626B35", "#8E303D", "#EBC1B7", "#420D1C", "#A1A1AA"];

interface AdminChartsProps {
  rsvpData: Array<{ name: string; value: number }>;
  drinksData: Array<{ name: string; count: number }>;
}

export function AdminCharts({ rsvpData, drinksData }: AdminChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm">
        <h3 className="font-serif-title text-lg font-bold text-[#420D1C] mb-4">
          Répartition des confirmations RSVP
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={rsvpData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {rsvpData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm">
        <h3 className="font-serif-title text-lg font-bold text-[#420D1C] mb-4">
          Préférences de boissons (Soirée)
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={drinksData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#420D1C" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
