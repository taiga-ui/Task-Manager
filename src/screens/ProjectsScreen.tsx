import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTasksContext } from "@/src/hooks/TasksProvider";

const getStatus = (done: number, total: number) => {
  if (total === 0 || done === 0) {
    return "未着手";
  }

  if (done >= total) {
    return "完了";
  }

  return "進行中";
};

export const ProjectsScreen = () => {
  const { projectProgress, deleteProjectById } = useTasksContext();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>プロジェクト</Text>

        {projectProgress.map(({ project, totalCount, completedCount }) => {
          const ratio = totalCount === 0 ? 0 : completedCount / totalCount;
          const renderRightActions = () => (
            <Pressable
              onPress={() => deleteProjectById(project.id)}
              style={styles.deleteAction}
            >
              <Text style={styles.deleteText}>削除</Text>
            </Pressable>
          );

          return (
            <Swipeable
              key={project.id}
              renderRightActions={renderRightActions}
              overshootRight={false}
            >
              <View style={styles.card}>
                <View style={styles.rowTop}>
                  <Text style={styles.projectName}>{project.name}</Text>
                  <Link
                    href={{
                      pathname: "/project-members/[id]",
                      params: { id: project.id, name: project.name },
                    }}
                    asChild
                  >
                    <Pressable hitSlop={10} style={styles.menuButton}>
                      <Text style={styles.menuText}>⋮</Text>
                    </Pressable>
                  </Link>
                </View>

                <Text style={styles.progressText}>
                  [{getStatus(completedCount, totalCount)}] {completedCount}/
                  {totalCount} 完了
                </Text>

                <View style={styles.progressRail}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: String(ratio * 100) + "%" },
                    ]}
                  />
                </View>
              </View>
            </Swipeable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF3F9",
  },
  content: {
    padding: 16,
    paddingTop: 10,
    paddingBottom: 100,
    gap: 12,
  },
  heading: {
    fontSize: 35,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    shadowColor: "#1E293B",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 2,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  projectName: {
    fontSize: 30,
    fontWeight: "800",
    color: "#0F172A",
  },
  menuButton: {
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  menuText: {
    fontSize: 22,
    color: "#94A3B8",
  },
  progressText: {
    marginTop: 8,
    color: "#334155",
    fontSize: 20,
    fontWeight: "600",
  },
  progressRail: {
    marginTop: 10,
    height: 8,
    borderRadius: 999,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#5CA9DA",
    borderRadius: 999,
  },
  deleteAction: {
    width: 84,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EF4444",
    borderRadius: 14,
    marginBottom: 12,
  },
  deleteText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});
