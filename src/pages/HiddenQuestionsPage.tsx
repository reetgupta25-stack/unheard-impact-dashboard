import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  HelpCircle,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useUnheard } from '../context/UnheardContext';
import { CentreId, QuestionStatus } from '../types/unheard';

const STATUS_FILTERS: ('All' | QuestionStatus)[] = ['All', 'Open', 'Investigating', 'Verified'];

export function HiddenQuestionsPage() {
  const {
    hiddenQuestions,
    addHiddenQuestion,
    updateHiddenQuestionStatus,
    updateHiddenQuestionNote,
    deleteHiddenQuestion,
  } = useUnheard();

  const [statusFilter, setStatusFilter] = useState<'All' | QuestionStatus>('All');
  const [centreFilter, setCentreFilter] = useState<CentreId>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [observedFact, setObservedFact] = useState('');
  const [unknownQuestion, setUnknownQuestion] = useState('');
  const [untestedAssumption, setUntestedAssumption] = useState('');
  const [centreScope, setCentreScope] = useState<CentreId>('all');
  const [initialNotes, setInitialNotes] = useState('');

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState('');

  const filteredItems = useMemo(() => {
    return hiddenQuestions.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (centreFilter !== 'all' && item.centreScope !== centreFilter) return false;
      return true;
    });
  }, [hiddenQuestions, statusFilter, centreFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!observedFact.trim() || !unknownQuestion.trim() || !untestedAssumption.trim()) return;
    addHiddenQuestion({
      centreScope,
      observedFact,
      unknownQuestion,
      untestedAssumption,
      notes: initialNotes,
    });
    setObservedFact('');
    setUnknownQuestion('');
    setUntestedAssumption('');
    setInitialNotes('');
    setCentreScope('all');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-6 border-b border-[#E7E8DF]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#777D75]">
            Epistemic Discipline · Separating Evidence from Assumptions
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18372C] tracking-tight">
            Hidden Questions
          </h2>
          <p className="text-sm text-[#777D75] leading-relaxed">
            When programme data is silent, teams often replace missing facts with unexamined beliefs.
            Use this log to keep observed data, open unknowns, and untested assumptions strictly
            separate.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="self-start lg:self-auto inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#18372C] transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? 'Close Form' : 'Add Hidden Question'}
        </button>
      </section>

      {/* Three Epistemic Definitions */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#244B3C]">
            <Eye className="h-4 w-4" />
            <span>OBSERVED FACTS</span>
          </div>
          <p className="text-xs text-[#777D75] leading-relaxed">
            Information directly supported by available registers, headcounts, or verified field logs.
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9A6312]">
            <HelpCircle className="h-4 w-4" />
            <span>UNKNOWN</span>
          </div>
          <p className="text-xs text-[#777D75] leading-relaxed">
            Information that has not yet been collected or verified from children, caregivers, or
            facilitators.
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E8DF] bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E3B2B]">
            <ShieldAlert className="h-4 w-4" />
            <span>UNTESTED ASSUMPTIONS</span>
          </div>
          <p className="text-xs text-[#777D75] leading-relaxed">
            Beliefs that may quietly shape programme decisions despite having no supporting evidence.
          </p>
        </div>
      </section>

      {/* Add Question Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#244B3C]/40 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E8DF]">
            <h3 className="text-base font-semibold text-[#18372C]">Log a New Hidden Question</h3>
            <div className="flex items-center gap-2">
              <label htmlFor="hq-centre" className="text-xs text-[#777D75]">
                Scope:
              </label>
              <select
                id="hq-centre"
                value={centreScope}
                onChange={(e) => setCentreScope(e.target.value as CentreId)}
                className="rounded-lg border border-[#E7E8DF] bg-[#F7F6F0] px-2.5 py-1.5 text-xs font-medium text-[#292D29]"
              >
                <option value="all">All Centres</option>
                <option value="centre-a">Centre A</option>
                <option value="centre-b">Centre B</option>
                <option value="centre-c">Centre C</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="hq-fact" className="block text-xs font-semibold text-[#244B3C] mb-1.5">
                Observed Fact
              </label>
              <textarea
                id="hq-fact"
                rows={3}
                required
                value={observedFact}
                onChange={(e) => setObservedFact(e.target.value)}
                placeholder="e.g., 25 children have irregular attendance."
                className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 p-3 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
              />
            </div>

            <div>
              <label
                htmlFor="hq-unknown"
                className="block text-xs font-semibold text-[#9A6312] mb-1.5"
              >
                Unknown Question
              </label>
              <textarea
                id="hq-unknown"
                rows={3}
                required
                value={unknownQuestion}
                onChange={(e) => setUnknownQuestion(e.target.value)}
                placeholder="e.g., Why are they missing sessions?"
                className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 p-3 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
              />
            </div>

            <div>
              <label
                htmlFor="hq-assumption"
                className="block text-xs font-semibold text-[#9E3B2B] mb-1.5"
              >
                Untested Assumption to Challenge
              </label>
              <textarea
                id="hq-assumption"
                rows={3}
                required
                value={untestedAssumption}
                onChange={(e) => setUntestedAssumption(e.target.value)}
                placeholder="e.g., They are not motivated to learn."
                className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 p-3 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="hq-notes" className="block text-xs font-medium text-[#777D75] mb-1.5">
              Investigation Notes (optional)
            </label>
            <input
              id="hq-notes"
              type="text"
              value={initialNotes}
              onChange={(e) => setInitialNotes(e.target.value)}
              placeholder="How will the team verify this in the field?"
              className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-[#E7E8DF] px-4 py-2 text-xs font-medium text-[#292D29] hover:bg-[#F7F6F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#244B3C] px-4 py-2 text-xs font-medium text-white hover:bg-[#18372C]"
            >
              Save Question Entry
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg border border-[#E7E8DF] bg-white p-1">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-[#244B3C] text-white'
                  : 'text-[#292D29] hover:bg-[#F7F6F0]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="hq-filter-centre" className="text-xs text-[#777D75]">
            Centre:
          </label>
          <select
            id="hq-filter-centre"
            value={centreFilter}
            onChange={(e) => setCentreFilter(e.target.value as CentreId)}
            className="rounded-lg border border-[#E7E8DF] bg-white px-3 py-1.5 text-xs font-medium text-[#292D29]"
          >
            <option value="all">All Centres</option>
            <option value="centre-a">Centre A</option>
            <option value="centre-b">Centre B</option>
            <option value="centre-c">Centre C</option>
          </select>
        </div>
      </section>

      {/* Entries List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-12 text-center space-y-2">
          <p className="text-base font-semibold text-[#18372C]">No questions match this filter</p>
          <p className="text-xs text-[#777D75]">
            Try selecting &quot;All&quot; or add a new question from your centre observations.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const isEditingNote = editingNoteId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-xl border border-[#E7E8DF] bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E7E8DF]">
                  <div className="flex items-center gap-2 text-xs text-[#777D75]">
                    <span className="font-medium text-[#18372C]">{item.centreLabel}</span>
                    <span>·</span>
                    <span className="font-mono">Updated {item.updatedAt}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Investigation status"
                      value={item.status}
                      onChange={(e) =>
                        updateHiddenQuestionStatus(item.id, e.target.value as QuestionStatus)
                      }
                      className="rounded-lg border border-[#E7E8DF] bg-[#F7F6F0] px-2.5 py-1.5 text-xs font-medium text-[#292D29] focus:outline-none focus:border-[#244B3C]"
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Verified">Verified</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => deleteHiddenQuestion(item.id)}
                      className="p-1.5 rounded-lg text-[#777D75] hover:text-[#9E3B2B] hover:bg-[#F7F6F0] transition-colors"
                      title="Delete entry"
                      aria-label="Delete hidden question"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* 3-Column Epistemic Triad */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="rounded-lg bg-[#DCE6DA]/35 p-4 space-y-1.5">
                    <p className="text-[11px] font-semibold tracking-wide text-[#244B3C]">
                      OBSERVED FACT
                    </p>
                    <p className="text-sm text-[#292D29] leading-relaxed">{item.observedFact}</p>
                  </div>

                  <div className="rounded-lg bg-[#F7F6F0] p-4 space-y-1.5">
                    <p className="text-[11px] font-semibold tracking-wide text-[#9A6312]">
                      UNKNOWN
                    </p>
                    <p className="text-sm text-[#292D29] leading-relaxed">{item.unknownQuestion}</p>
                  </div>

                  <div className="rounded-lg bg-[#F8EBE8]/70 p-4 space-y-1.5">
                    <p className="text-[11px] font-semibold tracking-wide text-[#9E3B2B]">
                      UNTESTED ASSUMPTION
                    </p>
                    <p className="text-sm text-[#292D29] leading-relaxed">
                      {item.untestedAssumption}
                    </p>
                  </div>
                </div>

                {/* Field Note */}
                <div className="pt-2">
                  {isEditingNote ? (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={editingNoteDraft}
                        onChange={(e) => setEditingNoteDraft(e.target.value)}
                        placeholder="Add verification note..."
                        className="flex-1 rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            updateHiddenQuestionNote(item.id, editingNoteDraft);
                            setEditingNoteId(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#244B3C] px-3 py-2 text-xs font-medium text-white hover:bg-[#18372C]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="rounded-lg border border-[#E7E8DF] px-3 py-2 text-xs font-medium text-[#292D29]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4 text-xs text-[#777D75]">
                      <p className="leading-relaxed">
                        <span className="font-medium text-[#292D29]">Field Note: </span>
                        {item.notes || 'No verification notes recorded yet.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(item.id);
                          setEditingNoteDraft(item.notes);
                        }}
                        className="inline-flex items-center gap-1 shrink-0 font-medium text-[#244B3C] hover:underline"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit note
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
