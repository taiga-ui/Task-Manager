import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CompletionLogModal } from "@/src/components/CompletionLogModal";
import { SummaryCard } from "@/src/components/SummaryCard";
import { TaskItem } from "@/src/components/TaskItem";
import { useTasksContext } from "@/src/hooks/TasksProvider";
import { Task } from "@/src/types/task";

export const HomeScreen = () => {
  const { tasks, summary, completeTaskWithLog, deleteTaskById } =
    useTasksContext();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const currentUserId = "user-1";

  const taskCountText = useMemo(() => {
    if (tasks.length === 0) {
      return "今日はタスクがありません";
    }

    if (tasks.length === 1) {
      return "あと1つで完了";
    }

    return "残り" + String(tasks.length) + "件";
  }, [tasks.length]);

  const handleCompleteWithAnimation = async (input: {
    taskId: string;
    actualTime: number;
    comment?: string;
  }) => {
    const ok = await completeTaskWithLog({
      ...input,
      userId: currentUserId,
    });

    if (!ok) {
      return false;
    }

    return true;
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.bgBubbleTop} />
      <View style={styles.bgBubbleBottom} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SummaryCard
          totalMinutes={summary.totalMinutes}
          completedCount={summary.completedCount}
          remainingTaskCount={tasks.length}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>今日のタスク</Text>
          <Text style={styles.subText}>{taskCountText}</Text>
        </View>

        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            title={task.title}
            onPressComplete={() => setSelectedTask(task)}
            onDelete={() => deleteTaskById(task.id)}
          />
        ))}
      </ScrollView>

      <CompletionLogModal
        visible={!!selectedTask}
        task={selectedTask}
        isLastTask={tasks.length === 1}
        context="personal"
        onClose={() => setSelectedTask(null)}
        onSubmit={handleCompleteWithAnimation}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF3F9",
  },
  bgBubbleTop: {
    position: "absolute",
    top: -80,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: "#DFEBF7",
  },
  bgBubbleBottom: {
    position: "absolute",
    bottom: -120,
    left: -70,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: "#E6F3FD",
  },
  scrollContent: {
    padding: 16,
    paddingTop: 10,
    paddingBottom: 120,
    gap: 14,
  },
  sectionHeader: {
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 35,
    fontWeight: "800",
    color: "#0F172A",
  },
  subText: {
    marginTop: 4,
    color: "#64748B",
    fontSize: 14,
    fontWeight: "600",
  },
});
