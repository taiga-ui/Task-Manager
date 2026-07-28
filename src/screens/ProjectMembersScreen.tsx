import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  UIManager,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CompletionLogModal } from "@/src/components/CompletionLogModal";
import { useTasksContext } from "@/src/hooks/TasksProvider";

export const ProjectMembersScreen = () => {
  const params = useLocalSearchParams<{ id?: string; name?: string }>();
  const projectName =
    typeof params.name === "string" ? params.name : "プロジェクト";
  const projectId = typeof params.id === "string" ? params.id : "unknown";

  const { tasks, projectProgress, completeTaskWithLog, createNewTask } =
    useTasksContext();
  const router = useRouter();

  const currentUserId = "user-1";

  const [members, setMembers] = useState<{ id: string; nickname: string }[]>([
    { id: "user-1", nickname: "ユウ" },
    { id: "user-2", nickname: "ミナミ" },
    { id: "user-3", nickname: "リョウ" },
    { id: "user-4", nickname: "アヤ" },
  ]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [assigningTaskId, setAssigningTaskId] = useState<string | null>(null);
  const [draftAssignees, setDraftAssignees] = useState<string[]>([]);
  const [assigneeByTaskId, setAssigneeByTaskId] = useState<
    Record<string, string[]>
  >({});
  const [addMemberVisible, setAddMemberVisible] = useState(false);
  const [addTaskVisible, setAddTaskVisible] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [copied, setCopied] = useState(false);

  const projectTasks = useMemo(
    () => tasks.filter((task) => task.projectId === projectId),
    [projectId, tasks],
  );

  const projectStats = useMemo(
    () => projectProgress.find((item) => item.project.id === projectId),
    [projectId, projectProgress],
  );

  const totalCount = projectStats?.totalCount ?? projectTasks.length;
  const completedCount = projectStats?.completedCount ?? 0;
  const progressRatio = totalCount === 0 ? 0 : completedCount / totalCount;
  const progressPercent = Math.min(100, Math.round(progressRatio * 100));

  const statusText = useMemo(() => {
    if (totalCount === 0 || completedCount === 0) {
      return "未着手";
    }
    if (completedCount >= totalCount) {
      return "完了";
    }
    return "進行中";
  }, [completedCount, totalCount]);

  const selectedTask = useMemo(
    () => projectTasks.find((task) => task.id === selectedTaskId) ?? null,
    [projectTasks, selectedTaskId],
  );

  useEffect(() => {
    if (Platform.OS === "android") {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  const memberDisplayName = (member: { id: string; nickname: string }) =>
    member.id === currentUserId ? "あなた" : member.nickname;

  const assigneeLabel = (assigneeIds: string[]) => {
    if (assigneeIds.length === 0) {
      return "担当なし";
    }

    const names = assigneeIds
      .map((assigneeId) => members.find((m) => m.id === assigneeId))
      .filter((m): m is { id: string; nickname: string } => !!m)
      .map((m) => memberDisplayName(m));

    if (names.length === 0) {
      return "担当なし";
    }

    if (names.length === 1) {
      return "👤 " + names[0];
    }

    return "👤 " + names[0] + " +" + String(names.length - 1);
  };

  const openAssigneePicker = (taskId: string) => {
    setAssigningTaskId(taskId);
    setDraftAssignees(assigneeByTaskId[taskId] ?? []);
  };

  const toggleAssignee = (userId: string) => {
    setDraftAssignees((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleSaveAssignees = () => {
    if (!assigningTaskId) {
      return;
    }

    setAssigneeByTaskId((prev) => ({
      ...prev,
      [assigningTaskId]: draftAssignees,
    }));
    setAssigningTaskId(null);
  };

  const handleAddMember = () => {
    const name = newMemberName.trim();
    if (!name) {
      return;
    }

    setMembers((prev) => [
      ...prev,
      { id: "user-" + String(Date.now()), nickname: name },
    ]);
    setNewMemberName("");
    setAddMemberVisible(false);
  };

  const handleAddTask = async () => {
    const title = newTaskTitle.trim();
    if (!title) {
      return;
    }

    await createNewTask({ title, projectId });
    setNewTaskTitle("");
    setAddTaskVisible(false);
  };

  const inviteLink = "task.app/invite/" + projectId;

  const handleCopyLink = async () => {
    await Clipboard.setStringAsync(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const handleCompleteTask = async (input: {
    taskId: string;
    actualTime: number;
    comment?: string;
    projectId?: string | null;
    userId?: string;
  }) => {
    LayoutAnimation.configureNext({
      duration: 180,
      update: { type: "easeInEaseOut" },
      delete: { type: "easeInEaseOut", property: "opacity" },
    });
    const ok = await completeTaskWithLog(input);
    if (ok) {
      setSelectedTaskId(null);
    }
    return ok;
  };

  const memberChips = useMemo(() => {
    const maxChips = 5;
    const visible = members.slice(0, maxChips);
    const hiddenCount = Math.max(0, members.length - visible.length);
    return { visible, hiddenCount };
  }, [members]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>戻る</Text>
          </Pressable>
          <View style={styles.headerMain}>
            <Text style={styles.heading}>{projectName}</Text>
            <Text style={styles.sub}>👤 {members.length}人</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>進捗</Text>
              <Text style={styles.summaryStatus}>{statusText}</Text>
            </View>
            <Text style={styles.summaryCount}>
              {completedCount} / {totalCount}
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${progressPercent}%` }]}
            />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.taskHeaderRow}>
            <Text style={styles.cardTitle}>タスク</Text>
            <Pressable
              onPress={() => setAddTaskVisible(true)}
              style={styles.taskAddButton}
            >
              <Text style={styles.taskAddText}>＋タスク追加</Text>
            </Pressable>
          </View>
          {projectTasks.length === 0 ? (
            <Text style={styles.emptyText}>まだタスクがありません。</Text>
          ) : (
            projectTasks.map((task) => (
              <View key={task.id} style={styles.taskRow}>
                <View style={styles.taskInfo}>
                  <Text style={styles.taskName}>{task.title}</Text>
                  <View style={styles.assigneeRow}>
                    <Pressable
                      onPress={() => openAssigneePicker(task.id)}
                      style={styles.assigneeLabel}
                    >
                      <Text style={styles.assigneeText}>
                        {assigneeLabel(assigneeByTaskId[task.id] ?? [])}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => openAssigneePicker(task.id)}
                      style={styles.assigneeButton}
                    >
                      <Text style={styles.assigneeButtonText}>＋担当</Text>
                    </Pressable>
                  </View>
                </View>
                <Pressable
                  onPress={() => setSelectedTaskId(task.id)}
                  style={styles.completeButton}
                >
                  <Text style={styles.completeButtonText}>完了</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.memberHeader}>
            <Text style={styles.cardTitle}>メンバー</Text>
            <Pressable
              onPress={() => setAddMemberVisible(true)}
              style={styles.memberAddButton}
            >
              <Text style={styles.memberAddText}>＋メンバー追加</Text>
            </Pressable>
          </View>
          <View style={styles.memberRow}>
            {memberChips.visible.map((member) => (
              <View key={member.id} style={styles.memberChip}>
                <Text style={styles.memberChipText}>
                  {memberDisplayName(member)}
                </Text>
              </View>
            ))}
            {memberChips.hiddenCount > 0 ? (
              <View style={styles.memberChip}>
                <Text style={styles.memberChipText}>
                  +{memberChips.hiddenCount}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>共有</Text>
          <View style={styles.inviteRow}>
            <Text style={styles.inviteText}>task.app/invite/…</Text>
            <Pressable onPress={handleCopyLink} style={styles.copyButton}>
              <Text style={styles.copyButtonText}>コピー</Text>
            </Pressable>
          </View>
          {copied ? (
            <Text style={styles.copiedText}>リンクをコピーしました</Text>
          ) : null}
        </View>
      </ScrollView>
      <CompletionLogModal
        visible={!!selectedTask}
        task={selectedTask}
        isLastTask={projectTasks.length === 1}
        context="project"
        onClose={() => setSelectedTaskId(null)}
        onSubmit={(input) =>
          handleCompleteTask({
            ...input,
            projectId,
            userId: currentUserId,
          })
        }
      />

      <Modal
        visible={addMemberVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddMemberVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setAddMemberVisible(false)}>
          <View style={styles.menuBackdrop}>
            <TouchableWithoutFeedback>
              <View style={styles.modalPanel}>
                <Text style={styles.modalTitle}>メンバー追加</Text>
                <TextInput
                  value={newMemberName}
                  onChangeText={setNewMemberName}
                  placeholder="ニックネーム"
                  style={styles.input}
                />
                <View style={styles.footerRow}>
                  <Pressable
                    onPress={() => setAddMemberVisible(false)}
                    style={styles.footerButton}
                  >
                    <Text style={styles.footerButtonText}>キャンセル</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleAddMember}
                    style={[styles.footerButton, styles.footerButtonPrimary]}
                  >
                    <Text
                      style={[
                        styles.footerButtonText,
                        styles.footerButtonTextPrimary,
                      ]}
                    >
                      追加
                    </Text>
                  </Pressable>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <Modal
        visible={addTaskVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddTaskVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setAddTaskVisible(false)}>
          <View style={styles.menuBackdrop}>
            <TouchableWithoutFeedback>
              <View style={styles.modalPanel}>
                <Text style={styles.modalTitle}>タスク追加</Text>
                <TextInput
                  value={newTaskTitle}
                  onChangeText={setNewTaskTitle}
                  placeholder="タスク名"
                  style={styles.input}
                />
                <View style={styles.footerRow}>
                  <Pressable
                    onPress={() => setAddTaskVisible(false)}
                    style={styles.footerButton}
                  >
                    <Text style={styles.footerButtonText}>キャンセル</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleAddTask}
                    style={[styles.footerButton, styles.footerButtonPrimary]}
                  >
                    <Text
                      style={[
                        styles.footerButtonText,
                        styles.footerButtonTextPrimary,
                      ]}
                    >
                      追加
                    </Text>
                  </Pressable>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <Modal
        visible={!!assigningTaskId}
        transparent
        animationType="fade"
        onRequestClose={() => setAssigningTaskId(null)}
      >
        <TouchableWithoutFeedback onPress={() => setAssigningTaskId(null)}>
          <View style={styles.menuBackdrop}>
            <TouchableWithoutFeedback>
              <View style={styles.modalPanel}>
                <Text style={styles.modalTitle}>担当を選択</Text>
                <View style={styles.assignList}>
                  {members.map((member) => {
                    const checked = draftAssignees.includes(member.id);
                    return (
                      <Pressable
                        key={member.id}
                        onPress={() => toggleAssignee(member.id)}
                        style={styles.assignItem}
                      >
                        <Text style={styles.assignItemText}>
                          {memberDisplayName(member)}
                        </Text>
                        <View
                          style={[
                            styles.assignCheck,
                            checked && styles.assignCheckActive,
                          ]}
                        />
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.footerRow}>
                  <Pressable
                    onPress={() => setAssigningTaskId(null)}
                    style={styles.footerButton}
                  >
                    <Text style={styles.footerButtonText}>キャンセル</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSaveAssignees}
                    style={[styles.footerButton, styles.footerButtonPrimary]}
                  >
                    <Text
                      style={[
                        styles.footerButtonText,
                        styles.footerButtonTextPrimary,
                      ]}
                    >
                      保存
                    </Text>
                  </Pressable>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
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
    paddingBottom: 120,
    gap: 12,
  },
  heading: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: "#E9F0F7",
  },
  backText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E293B",
  },
  headerMain: {
    flex: 1,
  },
  sub: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },
  card: {
    marginTop: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#1E293B",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },
  taskHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  taskAddButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#E8F4FC",
  },
  taskAddText: {
    color: "#2D7FB8",
    fontSize: 12,
    fontWeight: "700",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
  },
  summaryStatus: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
  },
  summaryCount: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  progressBar: {
    marginTop: 12,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#5CA9DA",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#FFFFFF",
  },
  emptyText: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600",
  },
  taskRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  taskInfo: {
    flex: 1,
  },
  taskName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  assigneeRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  assigneeLabel: {
    flexShrink: 1,
  },
  assigneeText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },
  assigneeButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
  },
  assigneeButtonText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2D7FB8",
  },
  completeButton: {
    backgroundColor: "#5CA9DA",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  completeButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  memberHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  memberAddButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#E8F4FC",
  },
  memberAddText: {
    color: "#2D7FB8",
    fontSize: 12,
    fontWeight: "700",
  },
  memberRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  memberChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
  },
  memberChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },
  inviteRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  inviteText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },
  copyButton: {
    backgroundColor: "#5CA9DA",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  copyButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  copiedText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "600",
    color: "#2D7FB8",
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.28)",
    justifyContent: "center",
    padding: 20,
  },
  menuPanel: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 8,
  },
  menuItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  menuItemDanger: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuItemDangerText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#EF4444",
  },
  modalPanel: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  primaryButton: {
    backgroundColor: "#5CA9DA",
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 10,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  assignList: {
    gap: 8,
  },
  assignItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  assignItemText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  assignCheck: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#CBD5E1",
  },
  assignCheckActive: {
    borderColor: "#5CA9DA",
    backgroundColor: "#5CA9DA",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 8,
  },
  footerButton: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  footerButtonPrimary: {
    borderWidth: 0,
    backgroundColor: "#58A8DA",
  },
  footerButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  footerButtonTextPrimary: {
    color: "#FFFFFF",
  },
});
