export type CentreId = 'all' | 'centre-a' | 'centre-b' | 'centre-c';
export type PeriodId = 'q4_2026' | 'nov_2026' | 'oct_2026';

export interface CentreSnapshot {
  id: Exclude<CentreId, 'all'>;
  name: string;
  locationLabel: string;
  facilitatorLead: string;
  sessionSchedule: string;
  enrolled: number;
  regular: number;
  irregular: number;
  assessed: number;
  unassessed: number;
  recordNote: string;
}

export interface ReportingPeriod {
  id: PeriodId;
  label: string;
  shortLabel: string;
  dateRange: string;
  description: string;
  centres: CentreSnapshot[];
}

export type EvidenceSeverity = 'High' | 'Medium' | 'Low';
export type EvidenceStatus = 'Uninvestigated' | 'In Progress' | 'Investigated';

export interface EvidenceNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface EvidenceGap {
  id: string;
  title: string;
  centreScope: CentreId;
  centreLabel: string;
  severity: EvidenceSeverity;
  status: EvidenceStatus;
  metricSummary: string;
  observedData: string;
  whatRemainsUnknown: string;
  whyItMatters: string;
  recommendedSteps: string[];
  notes: EvidenceNote[];
  updatedAt: string;
}

export type QuestionStatus = 'Open' | 'Investigating' | 'Verified';

export interface HiddenQuestionItem {
  id: string;
  centreScope: CentreId;
  centreLabel: string;
  observedFact: string;
  unknownQuestion: string;
  untestedAssumption: string;
  status: QuestionStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'To Do' | 'In Progress' | 'Completed';

export interface FieldTask {
  id: string;
  title: string;
  description: string;
  assignee: string;
  centreScope: CentreId;
  centreLabel: string;
  priority: TaskPriority;
  deadline: string;
  status: TaskStatus;
  linkedEvidenceId?: string;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  severity: EvidenceSeverity;
  route: string;
  read: boolean;
  createdAt: string;
}
