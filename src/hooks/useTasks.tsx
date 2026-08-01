import { useCallback, useEffect, useMemo, useState } from "react";

import {
  completeTask,
  createTask,
  createTaskLog,
  deleteTask,
  getIncompleteTasks,
  getLogs,
  getSummary,
} from "@/src/services/taskService";
import { Summary, Task, TaskLog } from "@/src/types/task";

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [summary, setSummary] = useState<Summary>({
    totalMinutes: 0,
    completedCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    const [nextTasks, nextLogs, nextSummary] = await Promise.all([
      getIncompleteTasks(),
      getLogs(),
      getSummary(),
    ]);

    setTasks(nextTasks);
    setLogs(nextLogs);
    setSummary(nextSummary);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const refreshLogsAndSummary = useCallback(async () => {
    const [nextLogs, nextSummary, nextTasks] = await Promise.all([
      getLogs(),
      getSummary(),
      getIncompleteTasks(),
    ]);

    setLogs(nextLogs);
    setSummary(nextSummary);
    setTasks(nextTasks);
  }, []);

  const createNewTask = useCallback(
    async (input: {
      title: string;
      plannedTime?: number;
      createdAt?: string;
    }) => {
      await createTask(input);
      const [nextTasks] = await Promise.all([getIncompleteTasks()]);
      setTasks(nextTasks);
    },
    [],
  );

  const completeTaskWithLog = useCallback(
    async (input: {
      taskId: string;
      actualTime: number;
      comment?: string;
      userId?: string;
    }) => {
      const done = await completeTask({ taskId: input.taskId });
      if (!done) {
        return false;
      }

      await createTaskLog({
        userId: input.userId,
        taskId: input.taskId,
        actualTime: input.actualTime,
        comment: input.comment,
      });

      await refreshLogsAndSummary();
      return true;
    },
    [refreshLogsAndSummary],
  );

  const deleteTaskById = useCallback(async (taskId: string) => {
    await deleteTask(taskId);
    const [nextTasks] = await Promise.all([getIncompleteTasks()]);
    setTasks(nextTasks);
  }, []);

  const taskTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    tasks.forEach((task) => map.set(task.id, task.title));
    return map;
  }, [tasks]);

  return {
    tasks,
    logs,
    summary,
    loading,
    taskTitleMap,
    createNewTask,
    completeTaskWithLog,
    deleteTaskById,
    reload: loadInitialData,
  };
};
