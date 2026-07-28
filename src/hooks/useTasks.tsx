import { useCallback, useEffect, useMemo, useState } from "react";

import {
  completeTask,
  createProject,
  createTask,
  createTaskLog,
  deleteProject,
  deleteTask,
  getIncompleteTasks,
  getLogs,
  getProjectProgress,
  getProjects,
  getSummary,
} from "@/src/services/taskService";
import { Project, Summary, Task, TaskLog } from "@/src/types/task";

type ProjectProgress = {
  project: Project;
  totalCount: number;
  completedCount: number;
};

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [summary, setSummary] = useState<Summary>({
    totalMinutes: 0,
    completedCount: 0,
  });
  const [projectProgress, setProjectProgress] = useState<ProjectProgress[]>([]);
  const [loading, setLoading] = useState(true);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    const [
      nextTasks,
      nextLogs,
      nextProjects,
      nextSummary,
      nextProjectProgress,
    ] = await Promise.all([
      getIncompleteTasks(),
      getLogs(),
      getProjects(),
      getSummary(),
      getProjectProgress(),
    ]);

    setTasks(nextTasks);
    setLogs(nextLogs);
    setProjects(nextProjects);
    setSummary(nextSummary);
    setProjectProgress(nextProjectProgress);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const refreshLogsAndSummary = useCallback(async () => {
    const [nextLogs, nextSummary, nextProjectProgress, nextTasks] =
      await Promise.all([
        getLogs(),
        getSummary(),
        getProjectProgress(),
        getIncompleteTasks(),
      ]);

    setLogs(nextLogs);
    setSummary(nextSummary);
    setProjectProgress(nextProjectProgress);
    setTasks(nextTasks);
  }, []);

  const createNewTask = useCallback(
    async (input: {
      title: string;
      plannedTime?: number;
      projectId?: string | null;
      createdAt?: string;
    }) => {
      await createTask(input);
      const [nextTasks, nextProjectProgress] = await Promise.all([
        getIncompleteTasks(),
        getProjectProgress(),
      ]);
      setTasks(nextTasks);
      setProjectProgress(nextProjectProgress);
    },
    [],
  );

  const createNewProject = useCallback(
    async (input: { name: string; ownerId: string }) => {
      await createProject(input);
      const [nextProjects, nextProjectProgress] = await Promise.all([
        getProjects(),
        getProjectProgress(),
      ]);
      setProjects(nextProjects);
      setProjectProgress(nextProjectProgress);
    },
    [],
  );

  const completeTaskWithLog = useCallback(
    async (input: {
      taskId: string;
      actualTime: number;
      comment?: string;
      projectId?: string | null;
      userId?: string;
    }) => {
      const done = await completeTask({ taskId: input.taskId });
      if (!done) {
        return false;
      }

      await createTaskLog({
        userId: input.userId,
        taskId: input.taskId,
        projectId: input.projectId,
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
    const [nextTasks, nextProjectProgress] = await Promise.all([
      getIncompleteTasks(),
      getProjectProgress(),
    ]);
    setTasks(nextTasks);
    setProjectProgress(nextProjectProgress);
  }, []);

  const deleteProjectById = useCallback(async (projectId: string) => {
    await deleteProject(projectId);
    const [
      nextProjects,
      nextProjectProgress,
      nextTasks,
      nextLogs,
      nextSummary,
    ] = await Promise.all([
      getProjects(),
      getProjectProgress(),
      getIncompleteTasks(),
      getLogs(),
      getSummary(),
    ]);
    setProjects(nextProjects);
    setProjectProgress(nextProjectProgress);
    setTasks(nextTasks);
    setLogs(nextLogs);
    setSummary(nextSummary);
  }, []);

  const taskTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    tasks.forEach((task) => map.set(task.id, task.title));
    return map;
  }, [tasks]);

  return {
    tasks,
    logs,
    projects,
    summary,
    projectProgress,
    loading,
    taskTitleMap,
    createNewTask,
    createNewProject,
    completeTaskWithLog,
    deleteTaskById,
    deleteProjectById,
    reload: loadInitialData,
  };
};
