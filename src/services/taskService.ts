import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  mockLogs,
  mockProjects,
  mockTasks,
  type InternalTask,
} from "@/src/mock/data";
import {
  CompleteTaskInput,
  CreateProjectInput,
  CreateTaskInput,
  CreateTaskLogInput,
  Project,
  Summary,
  Task,
  TaskLog,
} from "@/src/types/task";

let tasksStore: InternalTask[] = [...mockTasks];
let logsStore: TaskLog[] = [...mockLogs];
let projectsStore: Project[] = [...mockProjects];

const LOGS_STORAGE_KEY = "task-management:logs";

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const toPublicTask = ({
  completedAt: _completedAt,
  ...task
}: InternalTask): Task => task;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const hydrateLogs = async () => {
  const stored = await AsyncStorage.getItem(LOGS_STORAGE_KEY);
  if (!stored) {
    await AsyncStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logsStore));
    return logsStore;
  }

  try {
    const parsed = JSON.parse(stored) as TaskLog[];
    logsStore = parsed;
    return parsed;
  } catch {
    await AsyncStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logsStore));
    return logsStore;
  }
};

const persistLogs = async () => {
  await AsyncStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logsStore));
};

export const getTasks = async (): Promise<Task[]> => {
  await sleep(120);
  return tasksStore.map(toPublicTask);
};

export const getProjects = async (): Promise<Project[]> => {
  await sleep(120);
  return [...projectsStore];
};

export const createProject = async (
  input: CreateProjectInput,
): Promise<Project> => {
  await sleep(120);
  const newProject: Project = {
    id: "p-" + String(Date.now()),
    name: input.name,
    ownerId: input.ownerId,
  };

  projectsStore = [newProject, ...projectsStore];
  return newProject;
};

export const createTask = async (input: CreateTaskInput): Promise<Task> => {
  await sleep(120);
  const newTask: InternalTask = {
    id: "t-" + String(Date.now()),
    title: input.title,
    plannedTime: input.plannedTime,
    projectId: input.projectId,
    createdAt: input.createdAt ?? new Date().toISOString(),
  };

  tasksStore = [newTask, ...tasksStore];
  return toPublicTask(newTask);
};

export const deleteTask = async (taskId: string): Promise<void> => {
  await sleep(120);
  tasksStore = tasksStore.filter((task) => task.id !== taskId);
};

export const deleteProject = async (projectId: string): Promise<void> => {
  await sleep(120);
  projectsStore = projectsStore.filter((project) => project.id !== projectId);
  tasksStore = tasksStore.filter((task) => task.projectId !== projectId);
  const nextLogs = logsStore.filter((log) => log.projectId !== projectId);
  if (nextLogs.length !== logsStore.length) {
    logsStore = nextLogs;
    await persistLogs();
  }
};

export const completeTask = async ({
  taskId,
}: CompleteTaskInput): Promise<Task | null> => {
  await sleep(120);
  let completedTask: InternalTask | null = null;

  tasksStore = tasksStore.map((task) => {
    if (task.id !== taskId || task.completedAt) {
      return task;
    }

    completedTask = {
      ...task,
      completedAt: new Date().toISOString(),
    };

    return completedTask;
  });

  return completedTask ? toPublicTask(completedTask) : null;
};

export const createTaskLog = async (
  input: CreateTaskLogInput,
): Promise<TaskLog> => {
  await sleep(120);
  const newLog: TaskLog = {
    id: "l-" + String(Date.now()),
    userId: input.userId,
    taskId: input.taskId,
    projectId: input.projectId ?? null,
    actualTime: input.actualTime,
    comment: input.comment,
    createdAt: new Date().toISOString(),
  };

  logsStore = [newLog, ...logsStore];
  await persistLogs();
  return newLog;
};

export const getTodayLogs = async (): Promise<TaskLog[]> => {
  await sleep(120);
  const allLogs = await hydrateLogs();
  const today = new Date();
  return allLogs.filter((log) => isSameDay(new Date(log.createdAt), today));
};

export const getLogs = async (): Promise<TaskLog[]> => {
  await sleep(120);
  return await hydrateLogs();
};

export const getSummary = async (): Promise<Summary> => {
  await sleep(120);
  const todayLogs = await getTodayLogs();
  const totalMinutes = todayLogs.reduce((sum, log) => sum + log.actualTime, 0);
  return {
    totalMinutes,
    completedCount: todayLogs.length,
  };
};

export const getProjectProgress = async (): Promise<
  {
    project: Project;
    totalCount: number;
    completedCount: number;
  }[]
> => {
  await sleep(120);

  return projectsStore.map((project) => {
    const projectTasks = tasksStore.filter(
      (task) => task.projectId === project.id,
    );
    const completedCount = projectTasks.filter(
      (task) => !!task.completedAt,
    ).length;

    return {
      project,
      totalCount: projectTasks.length,
      completedCount,
    };
  });
};

export const getIncompleteTasks = async (): Promise<Task[]> => {
  await sleep(120);
  return tasksStore.filter((task) => !task.completedAt).map(toPublicTask);
};
