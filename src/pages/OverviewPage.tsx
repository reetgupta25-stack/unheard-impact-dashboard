import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Info,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ORGANISATION_PROFILE, REPORTING_PERIODS } from '../data/initialData';
import { useUnheard } from '../context/UnheardContext';
import { CentreId, PeriodId } from '../types/unheard';

const CENTRE_OPTIONS: { id: CentreId; label: string }[] = [
  { id: 'all', label: 'All Centres' },
  { id: 'centre-a', label: 'Centre A' },
  { id: 'centre-b', label: 'Centre B' },
  { id: 'centre-c', label: 'Centre C' },
];

export function OverviewPage() {
  const {
    selectedCentre,
    setSelectedCentre,
    selectedPeriodId,
    setSelectedPeriodId,
    activePeriod,
    evidenceGaps,
    activities,
  } = useUnheard();

  const filteredCentres = useMemo(() => {
    if (selectedCentre === 'all') return activePeriod.centres;
    return activePeriod.centres.filter((c) => c.id === selectedCentre);
  }, [activePeriod, selectedCentre]);

  const totals = useMemo(() => {
    return filteredCentres.reduce(
      (acc, c) => ({
        enrolled: acc.enrolled + c.enrolled,
        regular: acc.regular + c.regular,
        irregular: acc.irregular + c.irregular,
        assessed: acc.assessed + c.assessed,
        unassessed: acc.unassessed + c.unassessed,
      }),
      { enrolled: 0, regular: 0, irregular: 0, assessed: 0, unassessed: 0 }
    );
  }, [filteredCentres]);

  const regularRate = totals.enrolled
    ? Math.round((totals.regular / totals.enrolled) * 100)
    : 0;
  const irregularRate = totals.enrolled
    ? Math.round((totals.irregular / totals.enrolled) * 100)
    : 0;
  const assessmentRate = totals.enrolled
    ? Math.round((totals.assessed / totals.enrolled) * 100)
    : 0;

  const attendanceChartData = [
    { name: 'Regular Attendees', count: totals.regular, fill: '#244B3C' },
    { name: 'Irregular Attendees', count: totals.irregular, fill: '#B45309' },
  ];

  const assessmentChartData = [
    { name: 'Reading Assessed', value: totals.assessed, fill: '#244B3C' },
    { name: 'No Assessment Record', value: totals.unassessed, fill: '#D5DBD2' },
  ];

  const centreComparisonData = activePeriod.centres.map((c) => ({
    id: c.id,
    name: c.name,
    Enrolled: c.enrolled,
    Regular: c.regular,
    Assessed: c.assessed,
    isSelected: selectedCentre === 'all' || selectedCentre === c.id,
  }));

  const relevantAlerts = useMemo(() => {
    return evidenceGaps.filter((gap) => {
      if (selectedCentre === 'all') return true;
      return gap.centreScope === 'all' || gap.centreScope === selectedCentre;
    });
  }, [evidenceGaps, selectedCentre]);

  return (
    <div className="space-y-8">
      {/* Editorial Header & Filters */}
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between pb-6 border-b border-[#E7E8DF]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#777D75]">
            {ORGANISATION_PROFILE.programme} · {activePeriod.dateRange}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18372C] tracking-tight">
            What our records show — and where voices are missing
          </h2>
          <p className="text-sm text-[#777D75] leading-relaxed">
            Tracking {totals.enrolled} enrolled learners across{' '}
            {selectedCentre === 'all' ? 'Centres A, B, and C' : filteredCentres[0]?.name}. Missing
            assessment or attendance explanations indicate documentation gaps, not negative outcomes.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          {/* Centre Segmented Filter */}
          <div className="flex items-center gap-1 rounded-lg border border-[#E7E8DF] bg-white p-1">
            <span className="px-2 text-xs text-[#777D75] hidden sm:inline-flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" />
            </span>
            {CENTRE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedCentre(opt.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCentre === opt.id
                    ? 'bg-[#244B3C] text-white'
                    : 'text-[#292D29] hover:bg-[#F7F6F0]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Date / Reporting Period Selector */}
          <div className="flex items-center gap-2 rounded-lg border border-[#E7E8DF] bg-white px-3 py-1.5">
            <Calendar className="h-4 w-4 text-[#244B3C] shrink-0" />
            <label htmlFor="period-select" className="sr-only">
              Reporting period
            </label>
            <select
              id="period-select"
              value={selectedPeriodId}
              onChange={(e) => setSelectedPeriodId(e.target.value as PeriodId)}
              className="bg-transparent text-xs font-medium text-[#292D29] focus:outline-none pr-1"
            >
              {REPORTING_PERIODS.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.shortLabel}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Illustrative Sample Data Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#E7E8DF] bg-[#DCE6DA]/45 px-4 py-3 text-xs text-[#18372C]">
        <Info className="h-4 w-4 mt-0.5 shrink-0 text-[#244B3C]" />
        <p className="leading-relaxed">
          <span className="font-semibold">Illustrative Sample Data:</span> All organisation,
          centre, and participant figures for {ORGANISATION_PROFILE.name} ({activePeriod.shortLabel}
          ) are illustrative prototype data created for the AI Changemaker Cohort 2 submission by
          10x Impact Labs.
        </p>
      </div>

      {/* 4 Primary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5">
          <p className="text-xs font-medium text-[#777D75]">Total Enrolled Children</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#18372C] tabular-nums">
            {totals.enrolled}
          </p>
          <p className="mt-2 text-xs text-[#777D75]">
            {selectedCentre === 'all'
              ? 'Centre A (40) · Centre B (35) · Centre C (25)'
              : `${filteredCentres[0]?.locationLabel}`}
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5">
          <p className="text-xs font-medium text-[#777D75]">Regular Attendance Rate</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#244B3C] tabular-nums">
              {regularRate}%
            </span>
            <span className="font-mono text-xs text-[#777D75] tabular-nums">
              ({totals.regular} of {totals.enrolled})
            </span>
          </div>
          <p className="mt-2 text-xs text-[#777D75]">
            Attending scheduled afternoon reading circles consistently
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5">
          <p className="text-xs font-medium text-[#777D75]">Irregular Attendance Count</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#9A6312] tabular-nums">
              {totals.irregular}
            </span>
            <span className="font-mono text-xs text-[#777D75] tabular-nums">
              ({irregularRate}% of cohort)
            </span>
          </div>
          <p className="mt-2 text-xs text-[#777D75]">
            Absence reasons currently undocumented in registers
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5">
          <p className="text-xs font-medium text-[#777D75]">Assessment Coverage</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#9E3B2B] tabular-nums">
              {assessmentRate}%
            </span>
            <span className="font-mono text-xs text-[#777D75] tabular-nums">
              ({totals.assessed} assessed · {totals.unassessed} unrecorded)
            </span>
          </div>
          <p className="mt-2 text-xs text-[#777D75]">
            {totals.unassessed} children lack assessment records
          </p>
        </div>
      </section>

      {/* Primary Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Attendance Distribution Chart */}
        <div className="lg:col-span-4 rounded-xl border border-[#E7E8DF] bg-white p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#18372C]">Attendance Distribution</h3>
            <p className="mt-1 text-xs text-[#777D75]">
              Regular vs. irregular attendance across selected scope
            </p>
          </div>
          <div className="h-56 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={attendanceChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E8DF" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#777D75' }}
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
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={48}>
                  {attendanceChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="pt-3 border-t border-[#E7E8DF] flex items-center justify-between text-xs text-[#777D75]">
            <span>Regular: {totals.regular}</span>
            <span>Irregular: {totals.irregular}</span>
          </div>
        </div>

        {/* Assessment Coverage Chart */}
        <div className="lg:col-span-4 rounded-xl border border-[#E7E8DF] bg-white p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#18372C]">Assessment Coverage</h3>
            <p className="mt-1 text-xs text-[#777D75]">
              Recorded reading checks vs. missing assessment files
            </p>
          </div>
          <div className="h-56 mt-2 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={assessmentChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={2}
                  stroke="none"
                >
                  {assessmentChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E7E8DF',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-mono text-2xl font-semibold text-[#18372C] tabular-nums">
                {assessmentRate}%
              </span>
              <span className="text-[11px] text-[#777D75]">Assessed</span>
            </div>
          </div>
          <div className="pt-3 border-t border-[#E7E8DF] flex items-center justify-between text-xs text-[#777D75]">
            <span>Assessed: {totals.assessed}</span>
            <span>No record: {totals.unassessed}</span>
          </div>
        </div>

        {/* Centre Comparison Chart */}
        <div className="lg:col-span-4 rounded-xl border border-[#E7E8DF] bg-white p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#18372C]">Centre Comparison</h3>
            <p className="mt-1 text-xs text-[#777D75]">
              Enrolled, regular attendees, and assessed learners by centre
            </p>
          </div>
          <div className="h-56 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={centreComparisonData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E8DF" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#777D75' }}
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
                <Bar dataKey="Enrolled" fill="#DCE6DA" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Regular" fill="#5D7D6E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Assessed" fill="#244B3C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="pt-3 border-t border-[#E7E8DF] flex items-center justify-between text-xs text-[#777D75]">
            <span>Centre A: 50% assessed</span>
            <span>Centre B: 40%</span>
            <span className="font-medium text-[#9E3B2B]">Centre C: 24%</span>
          </div>
        </div>
      </section>

      {/* Evidence Gap Alerts & Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Evidence Gap Alerts */}
        <div className="lg:col-span-7 rounded-xl border border-[#E7E8DF] bg-white p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E7E8DF]">
            <div>
              <h3 className="text-base font-semibold text-[#18372C]">Evidence Gap Alerts</h3>
              <p className="mt-0.5 text-xs text-[#777D75]">
                Priority blind spots requiring field investigation before reporting impact
              </p>
            </div>
            <Link
              to="/evidence"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#244B3C] hover:underline whitespace-nowrap shrink-0"
            >
              Open Evidence Explorer
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#E7E8DF]">
            {relevantAlerts.slice(0, 4).map((gap) => (
              <div key={gap.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    {gap.status === 'Investigated' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#244B3C]" />
                    ) : gap.severity === 'High' ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-[#9E3B2B]" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-[#9A6312]" />
                    )}
                    <span
                      className={`font-medium ${
                        gap.severity === 'High'
                          ? 'text-[#9E3B2B]'
                          : gap.severity === 'Medium'
                          ? 'text-[#9A6312]'
                          : 'text-[#244B3C]'
                      }`}
                    >
                      {gap.severity} Priority
                    </span>
                    <span className="text-[#777D75]">·</span>
                    <span className="text-[#777D75]">{gap.centreLabel}</span>
                    <span className="text-[#777D75]">·</span>
                    <span className="text-[#292D29] font-medium">{gap.status}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#292D29]">{gap.title}</p>
                  <p className="text-xs text-[#777D75] leading-relaxed">{gap.observedData}</p>
                </div>
                <Link
                  to={`/evidence?focus=${gap.id}`}
                  className="self-start shrink-0 rounded-lg border border-[#E7E8DF] px-3 py-1.5 text-xs font-medium text-[#244B3C] hover:bg-[#F7F6F0] transition-colors whitespace-nowrap"
                >
                  Inspect
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-5 rounded-xl border border-[#E7E8DF] bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#E7E8DF]">
              <div>
                <h3 className="text-base font-semibold text-[#18372C]">Recent Activity</h3>
                <p className="mt-0.5 text-xs text-[#777D75]">
                  Latest investigation notes, status updates, and field actions
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#E7E8DF]">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="py-3.5 space-y-1">
                  <p className="text-xs text-[#292D29] leading-relaxed">
                    <span className="font-semibold">{act.actor}</span> {act.action}{' '}
                    <span className="font-medium text-[#18372C]">{act.target}</span>
                  </p>
                  <p className="font-mono text-[11px] text-[#777D75]">{act.timestamp}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E7E8DF] flex items-center justify-between">
            <Link
              to="/questions"
              className="text-xs font-medium text-[#244B3C] hover:underline"
            >
              Review Hidden Questions
            </Link>
            <Link
              to="/actions"
              className="text-xs font-medium text-[#244B3C] hover:underline"
            >
              Open Field Action Plan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
