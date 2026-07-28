import { Project, Task, TaskLog } from "@/src/types/task";

type InternalTask = Task & {
  completedAt?: string;
};

const now = new Date();
const todayISO = now.toISOString();

const shiftMinutes = (base: Date, minutes: number) => {
  const d = new Date(base);
  d.setMinutes(d.getMinutes() + minutes);
  return d.toISOString();
};

export const mockProjects: Project[] = [
  { id: "p1", name: "サークル新歓準備", ownerId: "user-1" },
  { id: "p2", name: "実験", ownerId: "user-1" },
  { id: "p3", name: "旅行準備", ownerId: "user-1" },
];

export const mockTasks: InternalTask[] = [
  {
    id: "t1",
    title: "実験レポート作成",
    plannedTime: 30,
    projectId: "p2",
    createdAt: shiftMinutes(now, -240),
  },
  {
    id: "t2",
    title: "英語プレゼン資料作成",
    plannedTime: 15,
    projectId: "p2",
    createdAt: shiftMinutes(now, -180),
  },
  {
    id: "t3",
    title: "プログラミング勉強",
    plannedTime: 60,
    projectId: null,
    createdAt: shiftMinutes(now, -120),
  },
  {
    id: "t4",
    title: "ゼミ資料の整理",
    plannedTime: 25,
    projectId: "p1",
    createdAt: shiftMinutes(now, -80),
    completedAt: shiftMinutes(now, -70),
  },
  {
    id: "t5",
    title: "サークル",
    plannedTime: 20,
    projectId: "p1",
    createdAt: todayISO,
  },
];

export const mockLogs: TaskLog[] = [
  {
    id: "l1",
    taskId: "t4",
    actualTime: 30,
    comment: "レポート作成のこまかい調整まで完了。",
    createdAt: shiftMinutes(now, -60),
  },
  {
    id: "l2",
    taskId: "t2",
    actualTime: 60,
    comment: "UI改善、機能追加",
    createdAt: shiftMinutes(now, -180),
  },
  {
    id: "l3",
    taskId: "t3",
    actualTime: 60,
    comment: "アプリの構想を整理",
    createdAt: shiftMinutes(now, -300),
  },
  {
    id: "l4",
    taskId: "t1",
    actualTime: 30,
    comment: "課題",
    createdAt: shiftMinutes(now, -1440),
  },
  {
    id: "l5",
    taskId: "t5",
    actualTime: 45,
    comment: "資料整理",
    createdAt: shiftMinutes(now, -2880),
  },
];

export type { InternalTask };
