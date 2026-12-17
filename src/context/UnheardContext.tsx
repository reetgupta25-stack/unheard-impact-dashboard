import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_EVIDENCE_GAPS,
  INITIAL_FIELD_TASKS,
  INITIAL_HIDDEN_QUESTIONS,
  INITIAL_NOTIFICATIONS,
  REPORTING_PERIODS,
} from '../data/initialData';
import {
  ActivityEvent,
  AppNotification,
  CentreId,
  EvidenceGap,
  EvidenceStatus,
  FieldTask,
  HiddenQuestionItem,
  PeriodId,
  QuestionStatus,
  ReportingPeriod,
  TaskPriority,
  TaskStatus,
} from '../types/unheard';

const STORAGE_KEYS = {
  EVIDENCE: 'unheard_evidence_gaps_v1',
  QUESTIONS: 'unheard_hidden_questions_v1',
  TASKS: 'unheard_field_tasks_v1',
  ACTIVITIES: 'unheard_activities_v1',
  NOTIFICATIONS: 'unheard_notifications_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function formatNow(): string {
  const now = new Date();
  return now.toISOString().slice(0, 10);
}

function formatActivityStamp(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

export function getCentreLabel(scope: CentreId): string {
  if (scope === 'centre-a') return 'Centre A';
  if (scope === 'centre-b') return 'Centre B';
  if (scope === 'centre-c') return 'Centre C';
  return 'All Centres';
}

interface UnheardContextValue {
  selectedCentre: CentreId;
  setSelectedCentre: (centre: CentreId) => void;
  selectedPeriodId: PeriodId;
  setSelectedPeriodId: (period: PeriodId) => void;
  activePeriod: ReportingPeriod;
  evidenceGaps: EvidenceGap[];
  hiddenQuestions: HiddenQuestionItem[];
  fieldTasks: FieldTask[];
  activities: ActivityEvent[];
  notifications: AppNotification[];
  unreadNotificationCount: number;
  toastMessage: string | null;
  clearToast: () => void;
  showToast: (msg: string) => void;
  // Evidence actions
  updateEvidenceStatus: (id: string, status: EvidenceStatus) => void;
  addEvidenceNote: (id: string, text: string, author?: string) => void;
  // Hidden Questions actions
  addHiddenQuestion: (input: {
    centreScope: CentreId;
    observedFact: string;
    unknownQuestion: string;
    untestedAssumption: string;
    notes: string;
  }) => void;
  updateHiddenQuestionStatus: (id: string, status: QuestionStatus) => void;
  updateHiddenQuestionNote: (id: string, notes: string) => void;
  deleteHiddenQuestion: (id: string) => void;
  // Field Action Plan actions
  addFieldTask: (input: {
    title: string;
    description: string;
    assignee: string;
    centreScope: CentreId;
    priority: TaskPriority;
    deadline: string;
    status: TaskStatus;
  }) => void;
  updateFieldTask: (id: string, updates: Partial<Omit<FieldTask, 'id' | 'createdAt'>>) => void;
  deleteFieldTask: (id: string) => void;
  // Notifications & Reset
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const UnheardContext = createContext<UnheardContextValue | undefined>(undefined);

export function UnheardProvider({ children }: { children: React.ReactNode }) {
  const [selectedCentre, setSelectedCentre] = useState<CentreId>('all');
  const [selectedPeriodId, setSelectedPeriodId] = useState<PeriodId>('q4_2026');

  const [evidenceGaps, setEvidenceGaps] = useState<EvidenceGap[]>(() =>
    loadFromStorage(STORAGE_KEYS.EVIDENCE, INITIAL_EVIDENCE_GAPS)
  );
  const [hiddenQuestions, setHiddenQuestions] = useState<HiddenQuestionItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.QUESTIONS, INITIAL_HIDDEN_QUESTIONS)
  );
  const [fieldTasks, setFieldTasks] = useState<FieldTask[]>(() =>
    loadFromStorage(STORAGE_KEYS.TASKS, INITIAL_FIELD_TASKS)
  );
  const [activities, setActivities] = useState<ActivityEvent[]>(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS)
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => saveToStorage(STORAGE_KEYS.EVIDENCE, evidenceGaps), [evidenceGaps]);
  useEffect(() => saveToStorage(STORAGE_KEYS.QUESTIONS, hiddenQuestions), [hiddenQuestions]);
  useEffect(() => saveToStorage(STORAGE_KEYS.TASKS, fieldTasks), [fieldTasks]);
  useEffect(() => saveToStorage(STORAGE_KEYS.ACTIVITIES, activities), [activities]);
  useEffect(() => saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications), [notifications]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);
  const clearToast = () => setToastMessage(null);

  const pushActivity = (actor: string, action: string, target: string) => {
    const entry: ActivityEvent = {
      id: `act-${Date.now()}`,
      actor,
      action,
      target,
      timestamp: formatActivityStamp(),
    };
    setActivities((prev) => [entry, ...prev].slice(0, 12));
  };

  const activePeriod =
    REPORTING_PERIODS.find((p) => p.id === selectedPeriodId) ?? REPORTING_PERIODS[0];

  const updateEvidenceStatus = (id: string, status: EvidenceStatus) => {
    const targetGap = evidenceGaps.find((g) => g.id === id);
    setEvidenceGaps((prev) =>
      prev.map((gap) =>
        gap.id === id ? { ...gap, status, updatedAt: formatNow() } : gap
      )
    );
    if (targetGap) {
      pushActivity('Meera Deshmukh', `Marked evidence status as ${status} for`, targetGap.title);
      showToast(`Evidence status updated to "${status}".`);
    }
  };

  const addEvidenceNote = (id: string, text: string, author = 'Meera Deshmukh') => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const targetGap = evidenceGaps.find((g) => g.id === id);
    setEvidenceGaps((prev) =>
      prev.map((gap) =>
        gap.id === id
          ? {
              ...gap,
              updatedAt: formatNow(),
              notes: [
                {
                  id: `note-${Date.now()}`,
                  author,
                  text: trimmed,
                  createdAt: formatNow(),
                },
                ...gap.notes,
              ],
            }
          : gap
      )
    );
    if (targetGap) {
      pushActivity(author, 'Added investigation note to', targetGap.title);
      showToast('Investigation note saved.');
    }
  };

  const addHiddenQuestion: UnheardContextValue['addHiddenQuestion'] = (input) => {
    const today = formatNow();
    const newItem: HiddenQuestionItem = {
      id: `hq-${Date.now()}`,
      centreScope: input.centreScope,
      centreLabel: getCentreLabel(input.centreScope),
      observedFact: input.observedFact.trim(),
      unknownQuestion: input.unknownQuestion.trim(),
      untestedAssumption: input.untestedAssumption.trim(),
      status: 'Open',
      notes: input.notes.trim(),
      createdAt: today,
      updatedAt: today,
    };
    setHiddenQuestions((prev) => [newItem, ...prev]);
    pushActivity('Meera Deshmukh', 'Logged hidden question on', newItem.observedFact);
    showToast('Hidden question added to investigation log.');
  };

  const updateHiddenQuestionStatus = (id: string, status: QuestionStatus) => {
    const item = hiddenQuestions.find((q) => q.id === id);
    setHiddenQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, status, updatedAt: formatNow() } : q))
    );
    if (item) {
      pushActivity('Meera Deshmukh', `Updated question status (${status}) for`, item.unknownQuestion);
      showToast(`Question marked as "${status}".`);
    }
  };

  const updateHiddenQuestionNote = (id: string, notes: string) => {
    setHiddenQuestions((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, notes: notes.trim(), updatedAt: formatNow() } : q
      )
    );
    showToast('Field note updated.');
  };

  const deleteHiddenQuestion = (id: string) => {
    setHiddenQuestions((prev) => prev.filter((q) => q.id !== id));
    showToast('Question entry removed.');
  };

  const addFieldTask: UnheardContextValue['addFieldTask'] = (input) => {
    const task: FieldTask = {
      id: `task-${Date.now()}`,
      title: input.title.trim(),
      description: input.description.trim(),
      assignee: input.assignee.trim() || 'Unassigned',
      centreScope: input.centreScope,
      centreLabel: getCentreLabel(input.centreScope),
      priority: input.priority,
      deadline: input.deadline,
      status: input.status,
      createdAt: formatNow(),
    };
    setFieldTasks((prev) => [task, ...prev]);
    pushActivity('Meera Deshmukh', 'Added field action task', task.title);
    showToast('Field action task created.');
  };

  const updateFieldTask: UnheardContextValue['updateFieldTask'] = (id, updates) => {
    const existing = fieldTasks.find((t) => t.id === id);
    setFieldTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextScope = updates.centreScope ?? t.centreScope;
        return {
          ...t,
          ...updates,
          centreLabel: getCentreLabel(nextScope),
        };
      })
    );
    if (existing) {
      if (updates.status && updates.status !== existing.status) {
        pushActivity('Meera Deshmukh', `Moved task to ${updates.status}:`, existing.title);
        showToast(`Task marked "${updates.status}".`);
      } else {
        showToast('Task updated.');
      }
    }
  };

  const deleteFieldTask = (id: string) => {
    const existing = fieldTasks.find((t) => t.id === id);
    setFieldTasks((prev) => prev.filter((t) => t.id !== id));
    if (existing) {
      pushActivity('Meera Deshmukh', 'Removed field action task', existing.title);
      showToast('Task deleted.');
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const resetDemoData = () => {
    setEvidenceGaps(INITIAL_EVIDENCE_GAPS);
    setHiddenQuestions(INITIAL_HIDDEN_QUESTIONS);
    setFieldTasks(INITIAL_FIELD_TASKS);
    setActivities(INITIAL_ACTIVITIES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedCentre('all');
    setSelectedPeriodId('q4_2026');
    showToast('Illustrative sample data restored to defaults.');
  };

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  return (
    <UnheardContext.Provider
      value={{
        selectedCentre,
        setSelectedCentre,
        selectedPeriodId,
        setSelectedPeriodId,
        activePeriod,
        evidenceGaps,
        hiddenQuestions,
        fieldTasks,
        activities,
        notifications,
        unreadNotificationCount,
        toastMessage,
        clearToast,
        showToast,
        updateEvidenceStatus,
        addEvidenceNote,
        addHiddenQuestion,
        updateHiddenQuestionStatus,
        updateHiddenQuestionNote,
        deleteHiddenQuestion,
        addFieldTask,
        updateFieldTask,
        deleteFieldTask,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </UnheardContext.Provider>
  );
}

export function useUnheard(): UnheardContextValue {
  const ctx = useContext(UnheardContext);
  if (!ctx) {
    throw new Error('useUnheard must be used inside UnheardProvider');
  }
  return ctx;
}
