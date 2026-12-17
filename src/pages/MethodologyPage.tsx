import React from 'react';
import { Calculator, Info, RotateCcw, ShieldCheck, Users } from 'lucide-react';
import { ORGANISATION_PROFILE } from '../data/initialData';
import { useUnheard } from '../context/UnheardContext';

export function MethodologyPage() {
  const { resetDemoData } = useUnheard();

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <section className="space-y-2 pb-6 border-b border-[#E7E8DF]">
        <p className="text-xs font-medium text-[#777D75]">
          Transparency, Calculations &amp; Responsible AI Governance
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18372C] tracking-tight">
          Settings &amp; Methodology
        </h2>
        <p className="text-sm text-[#777D75] leading-relaxed">
          UNHEARD is built to prevent organisations from mistaking partial records for complete
          truth. Below is how indicators are calculated and how evidence should be interpreted.
        </p>
      </section>

      {/* Illustrative Data Notice */}
      <section className="rounded-xl border border-[#E7E8DF] bg-[#DCE6DA]/40 p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#18372C]">
          <Info className="h-4 w-4 text-[#244B3C]" />
          <h3>Illustrative Sample Data Notice</h3>
        </div>
        <p className="text-sm text-[#292D29] leading-relaxed">
          All organisation details (<strong>{ORGANISATION_PROFILE.name}</strong>), programme records
          (<strong>{ORGANISATION_PROFILE.programme}</strong>), centre breakdowns (Centres A, B, and
          C), and participant figures (100 enrolled learners, 75 regular, 25 irregular, 40 assessed,
          60 unassessed) are <strong>illustrative sample data</strong> created for the{' '}
          {ORGANISATION_PROFILE.cohortTag}.
        </p>
        <p className="text-xs text-[#777D75] leading-relaxed">
          All interactive edits—including investigation statuses, notes, hidden questions, and field
          action tasks—are persisted locally in your browser&apos;s <code className="font-mono">localStorage</code>.
        </p>
      </section>

      {/* Indicator Calculations */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-[#18372C] pb-3 border-b border-[#E7E8DF]">
          <Calculator className="h-4 w-4 text-[#244B3C]" />
          <h3>How Indicators Are Calculated</h3>
        </div>

        <p className="text-xs text-[#777D75] leading-relaxed">
          All metrics use transparent, deterministic arithmetic—never opaque scoring models.
        </p>

        <dl className="divide-y divide-[#E7E8DF] text-sm">
          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <dt className="font-medium text-[#18372C]">Regular Attendance Rate</dt>
            <dd className="sm:col-span-2 text-xs text-[#292D29] space-y-1">
              <p className="font-mono text-[#244B3C]">
                (Regular Attendees ÷ Enrolled Children) × 100
              </p>
              <p className="text-[#777D75]">
                Example (Overall Q4): 75 ÷ 100 = 75%. Across centres: Centre A (32/40 = 80%),
                Centre B (26/35 = 74%), Centre C (17/25 = 68%).
              </p>
            </dd>
          </div>

          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <dt className="font-medium text-[#18372C]">Irregular Attendance Count</dt>
            <dd className="sm:col-span-2 text-xs text-[#292D29] space-y-1">
              <p className="font-mono text-[#244B3C]">Enrolled Children − Regular Attendees</p>
              <p className="text-[#777D75]">
                Example (Overall Q4): 100 − 75 = 25 irregular attendees (8 at Centre A, 9 at
                Centre B, 8 at Centre C).
              </p>
            </dd>
          </div>

          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <dt className="font-medium text-[#18372C]">Assessment Coverage</dt>
            <dd className="sm:col-span-2 text-xs text-[#292D29] space-y-1">
              <p className="font-mono text-[#244B3C]">
                (Children with Reading Assessments ÷ Enrolled Children) × 100
              </p>
              <p className="text-[#777D75]">
                Example (Overall Q4): 40 ÷ 100 = 40% assessed, leaving 60 children (60%) without
                assessment records.
              </p>
            </dd>
          </div>
        </dl>
      </section>

      {/* Responsible AI & Evidence Principles */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-semibold text-[#18372C] pb-3 border-b border-[#E7E8DF]">
          <ShieldCheck className="h-4 w-4 text-[#244B3C]" />
          <h3>Responsible Evidence &amp; AI Principles</h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <h4 className="text-sm font-semibold text-[#18372C]">
              1. Missing records do not automatically mean negative outcomes
            </h4>
            <p className="text-xs text-[#292D29] leading-relaxed">
              A child with no reading assessment record must <strong>never</strong> be labelled as a
              child who is not learning. Missing records frequently reflect operational
              bottlenecks—such as facilitator bandwidth, testing-day absences, late enrolment, or
              lack of quiet testing space—rather than learner ability.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E7E8DF] space-y-1.5">
            <h4 className="text-sm font-semibold text-[#18372C]">
              2. AI-assisted prompts suggest questions, never manufactured answers
            </h4>
            <p className="text-xs text-[#292D29] leading-relaxed">
              UNHEARD never fabricates participant stories, impact claims, or reasons behind
              irregular attendance. Any suggested investigation step is a starting prompt that
              requires human verification by facilitators, coordinators, caregivers, and learners.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E7E8DF] space-y-1.5">
            <h4 className="text-sm font-semibold text-[#18372C]">
              3. Separate Observed Facts, Unknowns, and Untested Assumptions
            </h4>
            <p className="text-xs text-[#292D29] leading-relaxed">
              Before adjusting programme design or reporting outcomes to funders, teams should
              explicitly document what is directly observed in registers versus what remains
              unverified.
            </p>
          </div>
        </div>
      </section>

      {/* Workspace Data Controls */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#18372C]">
            <Users className="h-4 w-4 text-[#244B3C]" />
            <span>Prototype Data Controls</span>
          </div>
          <p className="text-xs text-[#777D75]">
            Restore all Evidence Explorer notes, Hidden Questions, and Field Action Plan tasks to
            the initial illustrative dataset.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-lg border border-[#9E3B2B]/40 bg-white px-4 py-2 text-xs font-medium text-[#9E3B2B] hover:bg-[#F8EBE8] transition-colors whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Sample Data
        </button>
      </section>
    </div>
  );
}
