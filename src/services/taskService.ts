import AsyncStorage from "@react-native-async-storage/async-storage";

import { mockLogs, mockTasks, type InternalTask } from "@/src/mock/data";
import {
  CompleteTaskInput,
  CreateTaskInput,
  CreateTaskLogInput,
  Summary,
  Task,
  TaskLog,
} from "@/src/types/task";

let tasksStore: InternalTask[] = [...mockTasks];
let logsStore: TaskLog[] = [...mockLogs];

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

export const createTask = async (input: CreateTaskInput): Promise<Task> => {
  await sleep(120);
  const newTask: InternalTask = {
    id: "t-" + String(Date.now()),
    title: input.title,
    plannedTime: input.plannedTime,
    createdAt: input.createdAt ?? new Date().toISOString(),
  };

  tasksStore = [newTask, ...tasksStore];
  return toPublicTask(newTask);
};

export const deleteTask = async (taskId: string): Promise<void> => {
  await sleep(120);
  tasksStore = tasksStore.filter((task) => task.id !== taskId);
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

export const getIncompleteTasks = async (): Promise<Task[]> => {
  await sleep(120);
  return tasksStore.filter((task) => !task.completedAt).map(toPublicTask);
};
