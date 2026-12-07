import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

export default function LiveResultsCharts({ partyStandings = [] }) {
  const topParties = partyStandings.slice(0, 8);
  const donutData = partyStandings.slice(0, 6).map((p) => ({
    name: p.partyCode,
    fullName: p.partyName,
    value: p.voteCount,
    share: p.sharePercent,
    color: p.partyColor,
  }));

  const otherVotes = partyStandings.slice(6).reduce((sum, p) => sum + p.voteCount, 0);
  const otherShare = partyStandings.slice(6).reduce((sum, p) => sum + p.sharePercent, 0);
  if (otherVotes > 0) {
    donutData.push({
      name: 'Others',
      fullName: 'Other Parties',
      value: otherVotes,
      share: Number(otherShare.toFixed(1)),
      color: '#64748B',
    });
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Party-Wise Vote Tally
            </h3>
            <p className="text-xs text-slate-500">Top parties by verified digital ballots cast</p>
          </div>
        </div>

        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topParties} margin={{ top: 10, right: 8, left: -18, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="partyCode"
                interval={0}
                angle={-25}
                textAnchor="end"
                height={48}
                tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#F1F5F9' }}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                  fontSize: '12px',
                }}
                formatter={(value, _name, item) => [
                  `${value} votes (${item.payload.sharePercent}%)`,
                  item.payload.partyName,
                ]}
              />
              <Bar dataKey="voteCount" radius={[6, 6, 0, 0]} maxBarSize={42}>
                {topParties.map((entry) => (
                  <Cell key={entry.partyCode} fill={entry.partyColor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Donut Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-5">
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Vote Share Distribution
          </h3>
          <p className="text-xs text-slate-500">Proportional share across leading parties</p>
        </div>

        <div className="flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
          <div className="h-48 w-48 shrink-0 sm:h-56 sm:w-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={86}
                  paddingAngle={2}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                  formatter={(value, _name, item) => [
                    `${value} votes (${item.payload.share}%)`,
                    item.payload.fullName,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="w-full space-y-2 text-xs">
            {donutData.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 truncate font-medium text-slate-700">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {item.share}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
