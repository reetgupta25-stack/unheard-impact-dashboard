import React from 'react';
import { Download, Printer } from 'lucide-react';
import { ORGANISATION_PROFILE, PROGRAMME_DETAILS, REPORTING_PERIODS } from '../data/initialData';
import { useUnheard } from '../context/UnheardContext';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ReportsPage() {
  const { activePeriod, evidenceGaps, fieldTasks, showToast } = useUnheard();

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
  const irregularPct = Math.round((totals.irregular / totals.enrolled) * 100);
  const assessedPct = Math.round((totals.assessed / totals.enrolled) * 100);
  const unassessedPct = Math.round((totals.unassessed / totals.enrolled) * 100);

  const handleDownloadCsv = () => {
    const rows: (string | number)[][] = [
      ['UNHEARD. Evidence & Missing Voices Report'],
      ['Organisation', ORGANISATION_PROFILE.name],
      ['Programme', ORGANISATION_PROFILE.programme],
      ['Reporting Period', `${activePeriod.label} (${activePeriod.dateRange})`],
      ['Notice', 'Illustrative sample data for AI Changemaker Cohort 2 prototype by 10x Impact Labs'],
      [],
      ['KEY PROGRAMME METRICS'],
      ['Metric', 'Count', 'Percentage'],
      ['Total Enrolled Children', totals.enrolled, '100%'],
      ['Regular Attendees', totals.regular, `${regularPct}%`],
      ['Irregular Attendees', totals.irregular, `${irregularPct}%`],
      ['Children with Reading Assessments', totals.assessed, `${assessedPct}%`],
      ['Children without Assessment Records', totals.unassessed, `${unassessedPct}%`],
      [],
      ['CENTRE COMPARISON'],
      ['Centre', 'Location', 'Enrolled', 'Regular', 'Irregular', 'Assessed', 'Unassessed', 'Assessment Coverage %'],
      ...activePeriod.centres.map((c) => [
        c.name,
        c.locationLabel,
        c.enrolled,
        c.regular,
        c.irregular,
        c.assessed,
        c.unassessed,
        `${Math.round((c.assessed / c.enrolled) * 100)}%`,
      ]),
      [],
      ['IDENTIFIED EVIDENCE GAPS'],
      ['Title', 'Scope', 'Severity', 'Status', 'Observed Data', 'What Remains Unknown'],
      ...evidenceGaps.map((g) => [
        g.title,
        g.centreLabel,
        g.severity,
        g.status,
        g.observedData,
        g.whatRemainsUnknown,
      ]),
      [],
      ['RECOMMENDED FIELD ACTIONS'],
      ['Task', 'Assignee', 'Centre', 'Priority', 'Deadline', 'Status'],
      ...fieldTasks.map((t) => [
        t.title,
        t.assignee,
        t.centreLabel,
        t.priority,
        t.deadline,
        t.status,
      ]),
    ];

    const csvContent = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `unheard-evidence-report-${activePeriod.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('CSV report downloaded.');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Header & Exports */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-6 border-b border-[#E7E8DF]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#777D75]">
            {ORGANISATION_PROFILE.name} · {activePeriod.label}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18372C] tracking-tight">
            Programme Evidence &amp; Missing Voices Report
          </h2>
          <p className="text-sm text-[#777D75] leading-relaxed">
            Consolidated summary of cohort reach, centre comparisons, unresolved evidence gaps, and
            field investigation actions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 no-print">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E7E8DF] bg-white px-4 py-2.5 text-xs font-medium text-[#292D29] hover:bg-[#F7F6F0] transition-colors whitespace-nowrap"
          >
            <Printer className="h-4 w-4 text-[#244B3C]" />
            Print / Save PDF
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#18372C] transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Download CSV
          </button>
        </div>
      </section>

      {/* Programme Summary */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E7E8DF]">
          <h3 className="text-base font-semibold text-[#18372C]">01. Programme Summary</h3>
          <span className="font-mono text-xs text-[#777D75]">
            Illustrative Sample Cohort · {REPORTING_PERIODS[0].dateRange}
          </span>
        </div>
        <p className="text-sm text-[#292D29] leading-relaxed max-w-3xl">
          {PROGRAMME_DETAILS.summary} While <strong>{regularPct}%</strong> of enrolled children
          attend regularly, <strong>{unassessedPct}%</strong> ({totals.unassessed} children) still
          lack reading assessment records, and none of the {totals.irregular} irregular attendance
          cases currently include documented reasons.
        </p>
      </section>

      {/* Key Metrics */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4">
        <h3 className="text-base font-semibold text-[#18372C] pb-3 border-b border-[#E7E8DF]">
          02. Key Metrics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div>
            <p className="text-xs text-[#777D75]">Enrolled</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#18372C] tabular-nums">
              {totals.enrolled}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#777D75]">Regular Attendees</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#244B3C] tabular-nums">
              {totals.regular}{' '}
              <span className="text-xs text-[#777D75]">({regularPct}%)</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#777D75]">Irregular Attendees</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#9A6312] tabular-nums">
              {totals.irregular}{' '}
              <span className="text-xs text-[#777D75]">({irregularPct}%)</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#777D75]">With Assessments</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#244B3C] tabular-nums">
              {totals.assessed}{' '}
              <span className="text-xs text-[#777D75]">({assessedPct}%)</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#777D75]">Without Records</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#9E3B2B] tabular-nums">
              {totals.unassessed}{' '}
              <span className="text-xs text-[#777D75]">({unassessedPct}%)</span>
            </p>
          </div>
        </div>
      </section>

      {/* Centre Comparisons */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4">
        <h3 className="text-base font-semibold text-[#18372C] pb-3 border-b border-[#E7E8DF]">
          03. Centre Comparisons
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E7E8DF] text-xs font-medium text-[#777D75]">
                <th className="py-2.5 pr-4">Centre</th>
                <th className="py-2.5 px-3 text-right">Enrolled</th>
                <th className="py-2.5 px-3 text-right">Regular</th>
                <th className="py-2.5 px-3 text-right">Irregular</th>
                <th className="py-2.5 px-3 text-right">Assessed</th>
                <th className="py-2.5 pl-3 text-right">Coverage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E8DF]">
              {activePeriod.centres.map((c) => {
                const cov = Math.round((c.assessed / c.enrolled) * 100);
                return (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-medium text-[#18372C]">
                      {c.name}{' '}
                      <span className="text-xs font-normal text-[#777D75]">
                        · {c.locationLabel}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{c.enrolled}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{c.regular}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{c.irregular}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{c.assessed}</td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums font-semibold text-[#244B3C]">
                      {cov}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Evidence Gaps & Recommended Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#18372C] pb-3 border-b border-[#E7E8DF]">
            04. Evidence Gaps
          </h3>
          <div className="divide-y divide-[#E7E8DF]">
            {evidenceGaps.map((gap) => (
              <div key={gap.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-semibold ${
                      gap.severity === 'High'
                        ? 'text-[#9E3B2B]'
                        : gap.severity === 'Medium'
                        ? 'text-[#9A6312]'
                        : 'text-[#244B3C]'
                    }`}
                  >
                    {gap.severity} · {gap.centreLabel}
                  </span>
                  <span className="font-mono text-[#777D75]">{gap.status}</span>
                </div>
                <p className="text-sm font-medium text-[#292D29]">{gap.title}</p>
                <p className="text-xs text-[#777D75] leading-relaxed">{gap.whatRemainsUnknown}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#18372C] pb-3 border-b border-[#E7E8DF]">
            05. Recommended Field Actions
          </h3>
          <div className="divide-y divide-[#E7E8DF]">
            {fieldTasks.map((task) => (
              <div key={task.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#777D75]">
                  <span>
                    {task.priority} Priority · {task.centreLabel}
                  </span>
                  <span className="font-mono">{task.status}</span>
                </div>
                <p className="text-sm font-medium text-[#292D29]">{task.title}</p>
                <p className="text-xs text-[#777D75]">
                  Owner: {task.assignee} · Due {task.deadline}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
