export type Task = {
  id: string;
  title: string;
  plannedTime?: number;
  projectId?: string | null;
  createdAt: string;
};

export type TaskLog = {
  id: string;
  userId?: string;
  taskId: string;
  projectId?: string | null;
  actualTime: number;
  comment?: string;
  createdAt: string;
};

export type Project = {
  id: string;
  name: string;
  ownerId: string;
};

export type Summary = {
  totalMinutes: number;
  completedCount: number;
};

export type CompleteTaskInput = {
  taskId: string;
};

export type CreateTaskInput = {
  title: string;
  plannedTime?: number;
  projectId?: string | null;
  createdAt?: string;
};

export type CreateTaskLogInput = {
  userId?: string;
  taskId: string;
  projectId?: string | null;
  actualTime: number;
  comment?: string;
};

export type CreateProjectInput = {
  name: string;
  ownerId: string;
};
