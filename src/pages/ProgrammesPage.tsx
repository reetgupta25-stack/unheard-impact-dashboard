import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ORGANISATION_PROFILE, PROGRAMME_DETAILS, REPORTING_PERIODS } from '../data/initialData';
import { useUnheard } from '../context/UnheardContext';
import { PeriodId } from '../types/unheard';

export function ProgrammesPage() {
  const { activePeriod, selectedPeriodId, setSelectedPeriodId, setSelectedCentre } = useUnheard();

  const totals = activePeriod.centres.reduce(
    (acc, c) => ({
      enrolled: acc.enrolled + c.enrolled,
      regular: acc.regular + c.regular,
      irregular: acc.irregular + c.irregular,
      assessed: acc.assessed + c.assessed,
      unassessed: acc.unassessed + c.unassessed,
    }),
    { enrolled: 0, regular: 0, irregular: 0, assessed: 0, unassessed: 0 }
  );

  const regularPct = Math.round((totals.regular / totals.enrolled) * 100);
  const assessedPct = Math.round((totals.assessed / totals.enrolled) * 100);

  const chartData = activePeriod.centres.map((c) => ({
    name: c.name,
    Regular: c.regular,
    Irregular: c.irregular,
    Assessed: c.assessed,
    Unassessed: c.unassessed,
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-6 border-b border-[#E7E8DF]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#777D75]">
            {ORGANISATION_PROFILE.name} · Active Programme Portfolio
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18372C] tracking-tight">
            {PROGRAMME_DETAILS.title}
          </h2>
          <p className="text-sm text-[#777D75] leading-relaxed">{PROGRAMME_DETAILS.summary}</p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#E7E8DF] bg-white px-3 py-2 self-start lg:self-auto">
          <Calendar className="h-4 w-4 text-[#244B3C]" />
          <label htmlFor="prog-period" className="sr-only">
            Reporting period
          </label>
          <select
            id="prog-period"
            value={selectedPeriodId}
            onChange={(e) => setSelectedPeriodId(e.target.value as PeriodId)}
            className="bg-transparent text-xs font-medium text-[#292D29] focus:outline-none"
          >
            {REPORTING_PERIODS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Programme Summary Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#777D75]">
            <Users className="h-4 w-4 text-[#244B3C]" />
            <span>Total Participants</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#18372C] tabular-nums">
            {totals.enrolled}
          </p>
          <p className="mt-1.5 text-xs text-[#777D75]">
            Enrolled across Centres A (40), B (35), and C (25)
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#777D75]">
            <CheckCircle2 className="h-4 w-4 text-[#244B3C]" />
            <span>Attendance Overview</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#244B3C] tabular-nums">
              {regularPct}%
            </span>
            <span className="text-xs text-[#777D75]">regular ({totals.regular} children)</span>
          </div>
          <p className="mt-1.5 text-xs text-[#9A6312]">
            {totals.irregular} children have irregular attendance without logged reasons
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#777D75]">
            <BookOpen className="h-4 w-4 text-[#244B3C]" />
            <span>Assessment Coverage</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#9E3B2B] tabular-nums">
              {assessedPct}%
            </span>
            <span className="text-xs text-[#777D75]">assessed ({totals.assessed} children)</span>
          </div>
          <p className="mt-1.5 text-xs text-[#777D75]">
            {totals.unassessed} enrolled learners currently have no assessment record
          </p>
        </div>
      </section>

      {/* Objectives & Programme Information */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#18372C]">Programme Objectives</h3>
          <ol className="space-y-3 divide-y divide-[#E7E8DF]">
            {PROGRAMME_DETAILS.objectives.map((obj, idx) => (
              <li key={idx} className={idx > 0 ? 'pt-3 flex gap-3' : 'flex gap-3'}>
                <span className="font-mono text-xs font-semibold text-[#244B3C] mt-0.5 tabular-nums">
                  0{idx + 1}.
                </span>
                <p className="text-sm text-[#292D29] leading-relaxed">{obj}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#18372C]">Programme Information</h3>
          <dl className="divide-y divide-[#E7E8DF]">
            {PROGRAMME_DETAILS.cycleMetadata.map((item) => (
              <div key={item.label} className="py-3 flex flex-col gap-0.5">
                <dt className="text-xs text-[#777D75]">{item.label}</dt>
                <dd className="text-sm font-medium text-[#292D29]">{item.value}</dd>
              </div>
            ))}
            <div className="py-3 flex flex-col gap-0.5">
              <dt className="text-xs text-[#777D75]">Data Integrity Notice</dt>
              <dd className="text-xs text-[#777D75] leading-relaxed">
                Illustrative sample cohort figures for Udaan Learning Foundation ({activePeriod.shortLabel}).
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Centre-Wise Performance Table & Chart */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E7E8DF]">
          <div>
            <h3 className="text-base font-semibold text-[#18372C]">Centre-wise Performance</h3>
            <p className="mt-0.5 text-xs text-[#777D75]">
              Comparing enrolment, attendance regularity, and assessment coverage across all 3 centres
            </p>
          </div>
          <Link
            to="/evidence"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#244B3C] hover:underline whitespace-nowrap"
          >
            Investigate centre gaps
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E7E8DF] text-xs font-medium text-[#777D75]">
                <th className="py-3 pr-4">Centre</th>
                <th className="py-3 px-3">Facilitator</th>
                <th className="py-3 px-3 text-right">Enrolled</th>
                <th className="py-3 px-3 text-right">Regular</th>
                <th className="py-3 px-3 text-right">Irregular</th>
                <th className="py-3 px-3 text-right">Assessed</th>
                <th className="py-3 px-3 text-right">Unassessed</th>
                <th className="py-3 pl-3 text-right">Coverage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E8DF] text-sm">
              {activePeriod.centres.map((centre) => {
                const covPct = Math.round((centre.assessed / centre.enrolled) * 100);
                const regPct = Math.round((centre.regular / centre.enrolled) * 100);
                return (
                  <tr key={centre.id} className="hover:bg-[#F7F6F0]/70 transition-colors">
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-[#18372C]">{centre.name}</p>
                      <p className="text-xs text-[#777D75] flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {centre.locationLabel}
                      </p>
                    </td>
                    <td className="py-4 px-3">
                      <p className="text-xs font-medium text-[#292D29]">{centre.facilitatorLead}</p>
                      <p className="text-xs text-[#777D75]">{centre.sessionSchedule}</p>
                    </td>
                    <td className="py-4 px-3 text-right font-mono tabular-nums font-medium">
                      {centre.enrolled}
                    </td>
                    <td className="py-4 px-3 text-right font-mono tabular-nums text-[#244B3C]">
                      {centre.regular} <span className="text-xs text-[#777D75]">({regPct}%)</span>
                    </td>
                    <td className="py-4 px-3 text-right font-mono tabular-nums text-[#9A6312]">
                      {centre.irregular}
                    </td>
                    <td className="py-4 px-3 text-right font-mono tabular-nums font-medium text-[#244B3C]">
                      {centre.assessed}
                    </td>
                    <td className="py-4 px-3 text-right font-mono tabular-nums text-[#9E3B2B]">
                      {centre.unassessed}
                    </td>
                    <td className="py-4 pl-3 text-right">
                      <div className="inline-flex flex-col items-end gap-1">
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            covPct < 30 ? 'text-[#9E3B2B]' : 'text-[#244B3C]'
                          }`}
                        >
                          {covPct}%
                        </span>
                        <Link
                          to="/"
                          onClick={() => setSelectedCentre(centre.id)}
                          className="text-[11px] font-medium text-[#244B3C] hover:underline whitespace-nowrap"
                        >
                          Filter in Overview
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Centre Chart */}
        <div className="pt-4 border-t border-[#E7E8DF]">
          <p className="text-xs font-medium text-[#777D75] mb-3">
            Assessed vs. Unassessed Learners by Centre
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E8DF" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#292D29' }}
                  axisLine={{ stroke: '#E7E8DF' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#777D75' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F7F6F0' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E7E8DF',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Assessed" stackId="a" fill="#244B3C" barSize={56} />
                <Bar
                  dataKey="Unassessed"
                  stackId="a"
                  fill="#DCE6DA"
                  radius={[6, 6, 0, 0]}
                  barSize={56}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
