import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPlus,
  Clock,
  MessageSquarePlus,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useUnheard } from '../context/UnheardContext';
import { EvidenceSeverity, EvidenceStatus } from '../types/unheard';

const SEVERITY_FILTERS: ('All' | EvidenceSeverity)[] = ['All', 'High', 'Medium', 'Low'];
const STATUS_FILTERS: ('All' | EvidenceStatus)[] = [
  'All',
  'Uninvestigated',
  'In Progress',
  'Investigated',
];

export function EvidenceExplorerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { evidenceGaps, updateEvidenceStatus, addEvidenceNote, addFieldTask } = useUnheard();

  const [severityFilter, setSeverityFilter] = useState<'All' | EvidenceSeverity>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EvidenceStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('Meera Deshmukh');

  const filteredGaps = useMemo(() => {
    return evidenceGaps.filter((gap) => {
      if (severityFilter !== 'All' && gap.severity !== severityFilter) return false;
      if (statusFilter !== 'All' && gap.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          gap.title.toLowerCase().includes(q) ||
          gap.observedData.toLowerCase().includes(q) ||
          gap.centreLabel.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [evidenceGaps, severityFilter, statusFilter, searchQuery]);

  const focusedId = searchParams.get('focus');
  const [selectedId, setSelectedId] = useState<string>(focusedId || evidenceGaps[0]?.id || '');

  useEffect(() => {
    if (focusedId && evidenceGaps.some((g) => g.id === focusedId)) {
      setSelectedId(focusedId);
    }
  }, [focusedId, evidenceGaps]);

  useEffect(() => {
    if (filteredGaps.length > 0 && !filteredGaps.some((g) => g.id === selectedId)) {
      setSelectedId(filteredGaps[0].id);
    }
  }, [filteredGaps, selectedId]);

  const selectedGap = useMemo(
    () => filteredGaps.find((g) => g.id === selectedId) ?? null,
    [filteredGaps, selectedId]
  );

  const handleSelectGap = (id: string) => {
    setSelectedId(id);
    setSearchParams({ focus: id });
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGap || !noteInput.trim()) return;
    addEvidenceNote(selectedGap.id, noteInput, noteAuthor);
    setNoteInput('');
  };

  const handleSendStepToActionPlan = (stepText: string) => {
    if (!selectedGap) return;
    addFieldTask({
      title: stepText.length > 72 ? `${stepText.slice(0, 69)}...` : stepText,
      description: `Investigation step from Evidence Explorer ("${selectedGap.title}"): ${stepText}`,
      assignee: 'Meera Deshmukh',
      centreScope: selectedGap.centreScope,
      priority: selectedGap.severity,
      deadline: '2026-12-30',
      status: 'To Do',
    });
  };

  const investigatedCount = evidenceGaps.filter((g) => g.status === 'Investigated').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-6 border-b border-[#E7E8DF]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#777D75]">
            Diagnostic Evidence Audit · {evidenceGaps.length} Identified Gaps ·{' '}
            {investigatedCount} Investigated
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18372C] tracking-tight">
            Evidence Explorer
          </h2>
          <p className="text-sm text-[#777D75] leading-relaxed">
            Surface missing records, unverified explanations, and equity blind spots before drawing
            conclusions. Suggestions below require human field verification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/questions')}
          className="self-start lg:self-auto rounded-lg border border-[#E7E8DF] bg-white px-4 py-2 text-xs font-semibold text-[#244B3C] hover:bg-[#DCE6DA]/40 transition-colors whitespace-nowrap"
        >
          View Hidden Questions Log
        </button>
      </section>

      {/* Filter Bar */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Severity Filter */}
          <div className="flex items-center gap-1 rounded-lg bg-[#F7F6F0] p-1">
            <span className="px-2 text-xs font-medium text-[#777D75]">Severity:</span>
            {SEVERITY_FILTERS.map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  severityFilter === sev
                    ? 'bg-[#244B3C] text-white'
                    : 'text-[#292D29] hover:bg-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 rounded-lg bg-[#F7F6F0] p-1">
            <span className="px-2 text-xs font-medium text-[#777D75]">Status:</span>
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#244B3C] text-white'
                    : 'text-[#292D29] hover:bg-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full xl:w-72">
          <Search className="h-4 w-4 text-[#777D75] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter evidence issues..."
            aria-label="Filter evidence issues"
            className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 pl-9 pr-3 py-2 text-xs text-[#292D29] placeholder:text-[#777D75] focus:outline-none focus:border-[#244B3C]"
          />
        </div>
      </section>

      {/* Master-Detail Investigation Workspace */}
      {filteredGaps.length === 0 ? (
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#18372C]">
            No evidence gaps match the current filters
          </p>
          <p className="text-xs text-[#777D75]">
            Clear your severity, status, or search filters to inspect all identified programme gaps.
          </p>
          <button
            type="button"
            onClick={() => {
              setSeverityFilter('All');
              setStatusFilter('All');
              setSearchQuery('');
            }}
            className="mt-2 rounded-lg bg-[#244B3C] px-4 py-2 text-xs font-medium text-white hover:bg-[#18372C] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Evidence Cards List */}
          <div className="lg:col-span-5 space-y-3">
            {filteredGaps.map((gap) => {
              const isSelected = selectedGap?.id === gap.id;
              return (
                <button
                  key={gap.id}
                  type="button"
                  onClick={() => handleSelectGap(gap.id)}
                  className={`w-full text-left rounded-xl border p-5 transition-colors ${
                    isSelected
                      ? 'border-[#244B3C] bg-[#DCE6DA]/35'
                      : 'border-[#E7E8DF] bg-white hover:border-[#244B3C]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      {gap.status === 'Investigated' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#244B3C]" />
                      ) : gap.severity === 'High' ? (
                        <AlertTriangle className="h-3.5 w-3.5 text-[#9E3B2B]" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-[#9A6312]" />
                      )}
                      <span
                        className={
                          gap.severity === 'High'
                            ? 'text-[#9E3B2B]'
                            : gap.severity === 'Medium'
                            ? 'text-[#9A6312]'
                            : 'text-[#244B3C]'
                        }
                      >
                        {gap.severity} Severity
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-[#777D75]">{gap.status}</span>
                  </div>

                  <h3 className="mt-2 text-base font-semibold text-[#18372C] leading-snug">
                    {gap.title}
                  </h3>

                  <p className="mt-1.5 text-xs text-[#777D75] line-clamp-2 leading-relaxed">
                    {gap.observedData}
                  </p>

                  <div className="mt-3 pt-3 border-t border-[#E7E8DF] flex items-center justify-between text-xs text-[#777D75]">
                    <span>{gap.centreLabel}</span>
                    <span className="font-mono tabular-nums">
                      {gap.notes.length} {gap.notes.length === 1 ? 'note' : 'notes'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Evidence Investigation Detail Panel */}
          {selectedGap && (
            <div className="lg:col-span-7 rounded-xl border border-[#E7E8DF] bg-white p-6 sm:p-8 space-y-6">
              {/* Top Meta & Status Controls */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E7E8DF]">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#777D75]">
                    <span
                      className={`font-semibold ${
                        selectedGap.severity === 'High'
                          ? 'text-[#9E3B2B]'
                          : selectedGap.severity === 'Medium'
                          ? 'text-[#9A6312]'
                          : 'text-[#244B3C]'
                      }`}
                    >
                      {selectedGap.severity} Severity
                    </span>
                    <span>·</span>
                    <span>{selectedGap.centreLabel}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">{selectedGap.metricSummary}</span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#18372C]">
                    {selectedGap.title}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label htmlFor="detail-status" className="sr-only">
                    Update investigation status
                  </label>
                  <select
                    id="detail-status"
                    value={selectedGap.status}
                    onChange={(e) =>
                      updateEvidenceStatus(selectedGap.id, e.target.value as EvidenceStatus)
                    }
                    className="rounded-lg border border-[#E7E8DF] bg-[#F7F6F0] px-3 py-2 text-xs font-medium text-[#292D29] focus:outline-none focus:border-[#244B3C]"
                  >
                    <option value="Uninvestigated">Uninvestigated</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Investigated">Investigated</option>
                  </select>

                  {selectedGap.status !== 'Investigated' && (
                    <button
                      type="button"
                      onClick={() => updateEvidenceStatus(selectedGap.id, 'Investigated')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#244B3C] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#18372C] transition-colors whitespace-nowrap"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Investigated
                    </button>
                  )}
                </div>
              </div>

              {/* Epistemic Breakdown */}
              <div className="space-y-5">
                <div>
                  <h4 className="text-xs font-semibold tracking-wide text-[#244B3C]">
                    What the available data shows
                  </h4>
                  <p className="mt-1.5 text-sm text-[#292D29] leading-relaxed">
                    {selectedGap.observedData}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E7E8DF]">
                  <h4 className="text-xs font-semibold tracking-wide text-[#9A6312]">
                    What remains unknown
                  </h4>
                  <p className="mt-1.5 text-sm text-[#292D29] leading-relaxed">
                    {selectedGap.whatRemainsUnknown}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E7E8DF]">
                  <h4 className="text-xs font-semibold tracking-wide text-[#18372C]">
                    Why it matters
                  </h4>
                  <p className="mt-1.5 text-sm text-[#292D29] leading-relaxed">
                    {selectedGap.whyItMatters}
                  </p>
                </div>

                {/* Recommended Investigation Steps */}
                <div className="pt-4 border-t border-[#E7E8DF] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold tracking-wide text-[#18372C]">
                      Recommended investigation steps
                    </h4>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#777D75]">
                      <ShieldAlert className="h-3.5 w-3.5 text-[#244B3C]" />
                      Requires human field verification
                    </span>
                  </div>

                  <ul className="space-y-2.5">
                    {selectedGap.recommendedSteps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start justify-between gap-3 rounded-lg bg-[#F7F6F0] px-3.5 py-2.5"
                      >
                        <div className="flex items-start gap-2.5 text-xs text-[#292D29] leading-relaxed">
                          <span className="font-mono font-semibold text-[#244B3C] mt-0.5">
                            0{i + 1}.
                          </span>
                          <span>{step}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSendStepToActionPlan(step)}
                          title="Add to Field Action Plan"
                          className="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-[#244B3C] hover:underline whitespace-nowrap mt-0.5"
                        >
                          <ClipboardPlus className="h-3.5 w-3.5" />
                          Add task
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Investigation Notes */}
              <div className="pt-5 border-t border-[#E7E8DF] space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-[#18372C]">
                    Investigation Notes ({selectedGap.notes.length})
                  </h4>
                  <span className="font-mono text-[11px] text-[#777D75]">
                    Last updated {selectedGap.updatedAt}
                  </span>
                </div>

                <form onSubmit={handleAddNote} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label htmlFor="note-author" className="block text-xs text-[#777D75] mb-1">
                        Logged by
                      </label>
                      <input
                        id="note-author"
                        type="text"
                        value={noteAuthor}
                        onChange={(e) => setNoteAuthor(e.target.value)}
                        className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="note-text" className="block text-xs text-[#777D75] mb-1">
                        Field observation or verification note
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="note-text"
                          type="text"
                          value={noteInput}
                          onChange={(e) => setNoteInput(e.target.value)}
                          placeholder="Record what was verified in the field without assuming outcomes..."
                          className="flex-1 rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29] placeholder:text-[#777D75] focus:outline-none focus:border-[#244B3C]"
                        />
                        <button
                          type="submit"
                          disabled={!noteInput.trim()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#244B3C] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#18372C] disabled:opacity-45 transition-colors whitespace-nowrap"
                        >
                          <MessageSquarePlus className="h-3.5 w-3.5" />
                          Save Note
                        </button>
                      </div>
                    </div>
                  </div>
                </form>

                {selectedGap.notes.length === 0 ? (
                  <p className="text-xs text-[#777D75] py-2">
                    No field notes logged yet for this evidence gap.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E7E8DF]">
                    {selectedGap.notes.map((note) => (
                      <div key={note.id} className="py-3 space-y-1">
                        <p className="text-xs text-[#292D29] leading-relaxed">{note.text}</p>
                        <p className="text-[11px] font-mono text-[#777D75]">
                          {note.author} · {note.createdAt}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
