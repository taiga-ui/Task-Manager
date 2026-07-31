export type Task = {
  id: string;
  title: string;
  plannedTime?: number;
  createdAt: string;
};

export type TaskLog = {
  id: string;
  userId?: string;
  taskId: string;
  actualTime: number;
  comment?: string;
  createdAt: string;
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
  createdAt?: string;
};

export type CreateTaskLogInput = {
  userId?: string;
  taskId: string;
  actualTime: number;
  comment?: string;
};
