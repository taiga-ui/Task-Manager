import { createContext, ReactNode, useContext } from "react";

import { useTasks as useTasksState } from "@/src/hooks/useTasks";

type TasksContextValue = ReturnType<typeof useTasksState>;

const TasksContext = createContext<TasksContextValue | null>(null);

type Props = {
  children: ReactNode;
};

export const TasksProvider = ({ children }: Props) => {
  const value = useTasksState();

  return (
    <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
  );
};

export const useTasksContext = () => {
  const context = useContext(TasksContext);

  if (!context) {
    throw new Error("useTasksContext must be used within TasksProvider");
  }

  return context;
};
