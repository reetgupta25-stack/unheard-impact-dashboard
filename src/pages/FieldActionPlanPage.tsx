import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import { useUnheard } from '../context/UnheardContext';
import { CentreId, FieldTask, TaskPriority, TaskStatus } from '../types/unheard';

const STATUS_FILTERS: ('All' | TaskStatus)[] = ['All', 'To Do', 'In Progress', 'Completed'];
const PRIORITY_FILTERS: ('All' | TaskPriority)[] = ['All', 'High', 'Medium', 'Low'];

interface TaskFormState {
  title: string;
  description: string;
  assignee: string;
  centreScope: CentreId;
  priority: TaskPriority;
  deadline: string;
  status: TaskStatus;
}

const EMPTY_FORM: TaskFormState = {
  title: '',
  description: '',
  assignee: '',
  centreScope: 'all',
  priority: 'Medium',
  deadline: '2026-12-30',
  status: 'To Do',
};

export function FieldActionPlanPage() {
  const { fieldTasks, addFieldTask, updateFieldTask, deleteFieldTask } = useUnheard();

  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [centreFilter, setCentreFilter] = useState<CentreId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [isAdding, setIsAdding] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [formState, setFormState] = useState<TaskFormState>(EMPTY_FORM);

  const filteredTasks = useMemo(() => {
    return fieldTasks.filter((task) => {
      if (statusFilter !== 'All' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
      if (centreFilter !== 'all' && task.centreScope !== centreFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          task.title.toLowerCase().includes(q) ||
          task.description.toLowerCase().includes(q) ||
          task.assignee.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [fieldTasks, statusFilter, priorityFilter, centreFilter, searchQuery]);

  const counts = useMemo(() => {
    return {
      total: fieldTasks.length,
      todo: fieldTasks.filter((t) => t.status === 'To Do').length,
      inProgress: fieldTasks.filter((t) => t.status === 'In Progress').length,
      completed: fieldTasks.filter((t) => t.status === 'Completed').length,
    };
  }, [fieldTasks]);

  const openAddForm = () => {
    setEditingTaskId(null);
    setFormState(EMPTY_FORM);
    setIsAdding(true);
  };

  const openEditForm = (task: FieldTask) => {
    setIsAdding(false);
    setEditingTaskId(task.id);
    setFormState({
      title: task.title,
      description: task.description,
      assignee: task.assignee,
      centreScope: task.centreScope,
      priority: task.priority,
      deadline: task.deadline,
      status: task.status,
    });
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim()) return;
    if (editingTaskId) {
      updateFieldTask(editingTaskId, formState);
      setEditingTaskId(null);
    } else {
      addFieldTask(formState);
      setIsAdding(false);
    }
    setFormState(EMPTY_FORM);
  };

  const toggleCompleted = (task: FieldTask) => {
    const nextStatus: TaskStatus = task.status === 'Completed' ? 'To Do' : 'Completed';
    updateFieldTask(task.id, { status: nextStatus });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-6 border-b border-[#E7E8DF]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#777D75]">
            Actionable Follow-Up · Persisted Locally in Browser
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18372C] tracking-tight">
            Field Action Plan
          </h2>
          <p className="text-sm text-[#777D75] leading-relaxed">
            Turn evidence gaps and untested assumptions into concrete, human-verified field
            investigations across Centres A, B, and C.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="self-start lg:self-auto inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#18372C] transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Add Field Task
        </button>
      </section>

      {/* Task Counts */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-4">
          <p className="text-xs text-[#777D75]">Total Actions</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#18372C] tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-4">
          <p className="text-xs text-[#777D75]">To Do</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#9E3B2B] tabular-nums">
            {counts.todo}
          </p>
        </div>
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-4">
          <p className="text-xs text-[#777D75]">In Progress</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#9A6312] tabular-nums">
            {counts.inProgress}
          </p>
        </div>
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-4">
          <p className="text-xs text-[#777D75]">Completed</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#244B3C] tabular-nums">
            {counts.completed}
          </p>
        </div>
      </section>

      {/* Add / Edit Task Form */}
      {(isAdding || editingTaskId) && (
        <form
          onSubmit={handleSaveForm}
          className="rounded-xl border border-[#244B3C]/40 bg-white p-6 space-y-4"
        >
          <h3 className="text-base font-semibold text-[#18372C]">
            {editingTaskId ? 'Edit Field Task' : 'Create New Field Task'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="task-title" className="block text-xs font-medium text-[#292D29] mb-1">
                Task Title
              </label>
              <input
                id="task-title"
                type="text"
                required
                value={formState.title}
                onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                placeholder="e.g., Speak with parents and caregivers at Centre C"
                className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="task-desc" className="block text-xs font-medium text-[#292D29] mb-1">
                Field Approach / Description
              </label>
              <textarea
                id="task-desc"
                rows={2}
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                placeholder="Describe what information needs to be collected or verified..."
                className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 p-3 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
              />
            </div>

            <div>
              <label htmlFor="task-assignee" className="block text-xs font-medium text-[#292D29] mb-1">
                Assigned To
              </label>
              <input
                id="task-assignee"
                type="text"
                value={formState.assignee}
                onChange={(e) => setFormState({ ...formState, assignee: e.target.value })}
                placeholder="e.g., Sunita Pawar"
                className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29] focus:outline-none focus:border-[#244B3C]"
              />
            </div>

            <div>
              <label htmlFor="task-centre" className="block text-xs font-medium text-[#292D29] mb-1">
                Centre Scope
              </label>
              <select
                id="task-centre"
                value={formState.centreScope}
                onChange={(e) =>
                  setFormState({ ...formState, centreScope: e.target.value as CentreId })
                }
                className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29]"
              >
                <option value="all">All Centres</option>
                <option value="centre-a">Centre A</option>
                <option value="centre-b">Centre B</option>
                <option value="centre-c">Centre C</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-xs font-medium text-[#292D29] mb-1">
                Priority
              </label>
              <select
                id="task-priority"
                value={formState.priority}
                onChange={(e) =>
                  setFormState({ ...formState, priority: e.target.value as TaskPriority })
                }
                className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29]"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="task-deadline" className="block text-xs font-medium text-[#292D29] mb-1">
                  Deadline
                </label>
                <input
                  id="task-deadline"
                  type="date"
                  value={formState.deadline}
                  onChange={(e) => setFormState({ ...formState, deadline: e.target.value })}
                  className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29]"
                />
              </div>

              <div>
                <label htmlFor="task-status" className="block text-xs font-medium text-[#292D29] mb-1">
                  Status
                </label>
                <select
                  id="task-status"
                  value={formState.status}
                  onChange={(e) =>
                    setFormState({ ...formState, status: e.target.value as TaskStatus })
                  }
                  className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-2 text-xs text-[#292D29]"
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingTaskId(null);
              }}
              className="rounded-lg border border-[#E7E8DF] px-4 py-2 text-xs font-medium text-[#292D29] hover:bg-[#F7F6F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#244B3C] px-4 py-2 text-xs font-medium text-white hover:bg-[#18372C]"
            >
              {editingTaskId ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Toolbar */}
      <section className="rounded-xl border border-[#E7E8DF] bg-white p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-[#F7F6F0] p-1">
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

          <div className="flex items-center gap-1 rounded-lg bg-[#F7F6F0] p-1">
            <span className="px-2 text-xs text-[#777D75]">Priority:</span>
            {PRIORITY_FILTERS.map((pr) => (
              <button
                key={pr}
                type="button"
                onClick={() => setPriorityFilter(pr)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  priorityFilter === pr
                    ? 'bg-[#244B3C] text-white'
                    : 'text-[#292D29] hover:bg-white'
                }`}
              >
                {pr}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by centre"
            value={centreFilter}
            onChange={(e) => setCentreFilter(e.target.value as CentreId)}
            className="rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 px-3 py-1.5 text-xs font-medium text-[#292D29]"
          >
            <option value="all">All Centres</option>
            <option value="centre-a">Centre A</option>
            <option value="centre-b">Centre B</option>
            <option value="centre-c">Centre C</option>
          </select>
        </div>

        <div className="relative w-full xl:w-64">
          <Search className="h-4 w-4 text-[#777D75] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks or assignees..."
            aria-label="Search tasks"
            className="w-full rounded-lg border border-[#E7E8DF] bg-[#F7F6F0]/60 pl-9 pr-3 py-2 text-xs text-[#292D29] placeholder:text-[#777D75] focus:outline-none focus:border-[#244B3C]"
          />
        </div>
      </section>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-[#E7E8DF] bg-white p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#18372C]">No field tasks match your filters</p>
          <p className="text-xs text-[#777D75]">
            Adjust your filters or add a new investigation action for the field team.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('All');
              setPriorityFilter('All');
              setCentreFilter('all');
              setSearchQuery('');
            }}
            className="rounded-lg bg-[#244B3C] px-4 py-2 text-xs font-medium text-white hover:bg-[#18372C]"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E7E8DF] rounded-xl border border-[#E7E8DF] bg-white">
          {filteredTasks.map((task) => {
            const isDone = task.status === 'Completed';
            return (
              <div
                key={task.id}
                className={`p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                  isDone ? 'bg-[#F7F6F0]/50' : ''
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleCompleted(task)}
                    aria-label={isDone ? 'Mark task as incomplete' : 'Mark task completed'}
                    className="mt-0.5 text-[#244B3C] hover:text-[#18372C] shrink-0"
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-[#244B3C]" />
                    ) : (
                      <Circle className="h-5 w-5 text-[#777D75]" />
                    )}
                  </button>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          task.priority === 'High'
                            ? 'text-[#9E3B2B]'
                            : task.priority === 'Medium'
                            ? 'text-[#9A6312]'
                            : 'text-[#244B3C]'
                        }`}
                      >
                        {task.priority} Priority
                      </span>
                      <span className="text-[#777D75]">·</span>
                      <span className="text-[#777D75]">{task.centreLabel}</span>
                    </div>

                    <h3
                      className={`text-sm sm:text-base font-semibold ${
                        isDone ? 'line-through text-[#777D75]' : 'text-[#18372C]'
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-xs text-[#777D75] leading-relaxed max-w-2xl">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#777D75]">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[#244B3C]" />
                        {task.assignee}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-[#244B3C]" />
                        Due {task.deadline}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#244B3C]" />
                        {task.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2 shrink-0 pl-8 lg:pl-0">
                  <select
                    aria-label="Change task status"
                    value={task.status}
                    onChange={(e) =>
                      updateFieldTask(task.id, { status: e.target.value as TaskStatus })
                    }
                    className="rounded-lg border border-[#E7E8DF] bg-[#F7F6F0] px-2.5 py-1.5 text-xs font-medium text-[#292D29]"
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openEditForm(task)}
                    className="p-2 rounded-lg border border-[#E7E8DF] text-[#292D29] hover:bg-[#F7F6F0]"
                    title="Edit task"
                    aria-label="Edit task"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteFieldTask(task.id)}
                    className="p-2 rounded-lg border border-[#E7E8DF] text-[#777D75] hover:text-[#9E3B2B] hover:bg-[#F7F6F0]"
                    title="Delete task"
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
