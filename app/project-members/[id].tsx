import { Stack } from "expo-router";

import { TasksProvider } from "@/src/hooks/TasksProvider";
import { ProjectMembersScreen } from "@/src/screens/ProjectMembersScreen";

export default function ProjectMembersRoute() {
  return (
    <TasksProvider>
      <Stack.Screen options={{ headerShown: false }} />
      <ProjectMembersScreen />
    </TasksProvider>
  );
}
