export type AccountStatus =
  | 'pending'
  | 'info_requested'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'revoked';

export type Category = 'organizational' | 'external';

export type PermissionKey =
  | 'admin.requests'
  | 'admin.members'
  | 'admin.units'
  | 'admin.roles'
  | 'admin.tasks'
  | 'admin.events'
  | 'admin.content'
  | 'admin.docs'
  | 'admin.logs'
  | 'portal.tasks'
  | 'portal.team'
  | 'portal.docs'
  | 'portal.progress'
  | 'events.participate';

export interface Role {
  id: string;
  key: string;
  name: string;
  description: string;
  permissions: PermissionKey[];
  locked?: boolean;
}

export interface Account {
  id: string;
  fullName: string;
  email: string;
  password: string;
  category: Category;
  status: AccountStatus;
  roleKey: string;
  unitIds: string[];
  title: string;
  phone?: string;
  city?: string;
  school?: string;
  motivation?: string;
  requestedRole?: string;
  submittedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  adminNote?: string;
}

export type UnitKind = 'Executive' | 'Department' | 'Project' | 'Events' | 'HR' | 'Committee';

export interface Unit {
  id: string;
  name: string;
  kind: UnitKind;
  description: string;
  coordinatorId?: string;
  memberIds: string[];
  createdAt: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type Priority = 'Low' | 'Medium' | 'High';

export interface TaskComment {
  id: string;
  authorId: string;
  text: string;
  at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  unitId: string;
  assigneeId?: string;
  priority: Priority;
  status: TaskStatus;
  due: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  comments: TaskComment[];
}

export type EventStatus = 'draft' | 'published' | 'closed';

export interface EventItem {
  id: string;
  title: string;
  type: string;
  description: string;
  date: string;
  location: string;
  status: EventStatus;
  capacity: number;
  openRegistration: boolean;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  userId?: string;
  name: string;
  email: string;
  organization?: string;
  status: 'registered' | 'attended' | 'cancelled';
  at: string;
}

export interface NewsPost {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  status: 'draft' | 'published';
  author: string;
  date: string;
}

export interface Doc {
  id: string;
  title: string;
  category: string;
  size: string;
  visibility: 'all' | 'org' | 'unit';
  unitId?: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
}

export interface LogEntry {
  id: string;
  at: string;
  actorId?: string;
  actorName: string;
  action: string;
  entity: string;
  detail: string;
}

export interface DB {
  accounts: Account[];
  roles: Role[];
  units: Unit[];
  tasks: Task[];
  events: EventItem[];
  registrations: EventRegistration[];
  news: NewsPost[];
  docs: Doc[];
  notifications: AppNotification[];
  logs: LogEntry[];
  version: number;
}
