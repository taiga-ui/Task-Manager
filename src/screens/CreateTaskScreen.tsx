import { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTasksContext } from "@/src/hooks/TasksProvider";

export const CreateTaskScreen = () => {
  const { createNewProject, createNewTask } = useTasksContext();

  const [title, setTitle] = useState("");
  const [projectName, setProjectName] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [tempSelectedDate, setTempSelectedDate] = useState(new Date());

  const canSubmit = useMemo(() => title.trim().length > 0, [title]);
  const canCreateProject = useMemo(
    () => projectName.trim().length > 0,
    [projectName],
  );

  const handleCreate = async () => {
    if (!canSubmit) {
      return;
    }

    const createdAt = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      12,
      0,
      0,
    ).toISOString();

    await createNewTask({
      title: title.trim(),
      createdAt,
    });

    setTitle("");
    Alert.alert("作成完了", "タスクを追加しました。");
  };

  const handleCreateProject = async () => {
    if (!canCreateProject) {
      return;
    }

    await createNewProject({
      name: projectName.trim(),
      ownerId: "owner-1",
    });

    setProjectName("");
    Alert.alert("作成完了", "プロジェクトを作成しました。");
  };

  const monthLabel = useMemo(() => {
    return (
      calendarMonth.getFullYear() + "年" + (calendarMonth.getMonth() + 1) + "月"
    );
  }, [calendarMonth]);

  const selectedDateLabel = useMemo(() => {
    return (
      selectedDate.getFullYear() +
      "/" +
      String(selectedDate.getMonth() + 1).padStart(2, "0") +
      "/" +
      String(selectedDate.getDate()).padStart(2, "0")
    );
  }, [selectedDate]);

  const calendarWeeks = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: (Date | null)[] = [];

    for (let i = 0; i < startOffset; i += 1) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      days.push(new Date(year, month, day));
    }

    const weeks: (Date | null)[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return weeks;
  }, [calendarMonth]);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const handlePickDate = (date: Date) => {
    setTempSelectedDate(date);
  };

  const handleOpenCalendar = () => {
    setTempSelectedDate(selectedDate);
    setCalendarMonth(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );
    setCalendarVisible(true);
  };

  const handleCancelCalendar = () => {
    setCalendarVisible(false);
  };

  const handleConfirmCalendar = () => {
    setSelectedDate(tempSelectedDate);
    setCalendarVisible(false);
  };

  const handleSetToday = () => {
    const today = new Date();
    setTempSelectedDate(today);
    setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const moveMonth = (delta: number) => {
    setCalendarMonth(
      new Date(
        calendarMonth.getFullYear(),
        calendarMonth.getMonth() + delta,
        1,
      ),
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>作成</Text>

        <Text style={styles.sectionTitle}>個人タスク作成</Text>
        <Text style={styles.helperText}>個人のタスクとして追加されます。</Text>

        <Text style={styles.label}>タスク名</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="例: レポート作成"
          style={styles.input}
        />

        <Text style={styles.label}>日付</Text>
        <Pressable onPress={handleOpenCalendar} style={styles.dateButton}>
          <Text style={styles.dateButtonText}>{selectedDateLabel}</Text>
          <Text style={styles.dateButtonSub}>日付を選択</Text>
        </Pressable>

        <Pressable
          onPress={handleCreate}
          style={({ pressed }) => [
            styles.submitButton,
            !canSubmit && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.submitText}>タスクを追加</Text>
        </Pressable>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>プロジェクト作成</Text>
        <Text style={styles.helperText}>
          プロジェクトのタスクはプロジェクトの詳細画面から追加します。
        </Text>
        <Text style={styles.label}>プロジェクト名</Text>
        <TextInput
          value={projectName}
          onChangeText={setProjectName}
          placeholder="例: 共同研究"
          style={styles.input}
        />
        <Pressable
          onPress={handleCreateProject}
          style={({ pressed }) => [
            styles.submitButton,
            !canCreateProject && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.submitText}>プロジェクトを作成</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={calendarVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancelCalendar}
      >
        <TouchableWithoutFeedback onPress={handleCancelCalendar}>
          <View style={styles.modalBackdrop}>
            <TouchableWithoutFeedback>
              <View style={styles.modalPanel}>
                <Text style={styles.modalTitle}>日付</Text>
                <View style={styles.calendarHeader}>
                  <Pressable
                    onPress={() => moveMonth(-1)}
                    style={styles.navButton}
                  >
                    <Text style={styles.navButtonText}>‹</Text>
                  </Pressable>
                  <View style={styles.monthCenter}>
                    <Text style={styles.calendarTitle}>{monthLabel}</Text>
                    <Text style={styles.monthCaret}>▾</Text>
                  </View>
                  <Pressable
                    onPress={() => moveMonth(1)}
                    style={styles.navButton}
                  >
                    <Text style={styles.navButtonText}>›</Text>
                  </Pressable>
                </View>
                <View style={styles.weekHeader}>
                  {["日", "月", "火", "水", "木", "金", "土"].map((label) => (
                    <Text key={label} style={styles.weekText}>
                      {label}
                    </Text>
                  ))}
                </View>
                {calendarWeeks.map((week, weekIndex) => (
                  <View key={`week-${weekIndex}`} style={styles.weekRow}>
                    {week.map((date, index) => {
                      if (!date) {
                        return (
                          <View key={`empty-${index}`} style={styles.dayCell} />
                        );
                      }

                      const selected = isSameDay(date, tempSelectedDate);
                      return (
                        <Pressable
                          key={date.toISOString()}
                          onPress={() => handlePickDate(date)}
                          style={[
                            styles.dayCell,
                            selected && styles.dayCellSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayText,
                              selected && styles.dayTextSelected,
                            ]}
                          >
                            {date.getDate()}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
                <Pressable onPress={handleSetToday} style={styles.todayButton}>
                  <Text style={styles.todayButtonText}>今日の日付を設定</Text>
                </Pressable>
                <View style={styles.footerRow}>
                  <Pressable
                    onPress={handleCancelCalendar}
                    style={styles.footerButton}
                  >
                    <Text style={styles.footerButtonText}>キャンセル</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleConfirmCalendar}
                    style={[styles.footerButton, styles.footerButtonPrimary]}
                  >
                    <Text
                      style={[
                        styles.footerButtonText,
                        styles.footerButtonTextPrimary,
                      ]}
                    >
                      設定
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
    paddingBottom: 100,
  },
  heading: {
    fontSize: 35,
    fontWeight: "800",
    color: "#0F172A",
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    color: "#334155",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 14,
  },
  dateButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
  },
  dateButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  dateButtonSub: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  submitButton: {
    marginTop: 8,
    backgroundColor: "#58A8DA",
    borderRadius: 14,
    alignItems: "center",
    paddingVertical: 12,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.85,
  },
  divider: {
    marginBottom: 12,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  helperText: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.32)",
    justifyContent: "center",
    padding: 20,
  },
  modalPanel: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  monthCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  calendarTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  monthCaret: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 2,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
  },
  navButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  weekHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  weekText: {
    width: 36,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  dayCell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCellSelected: {
    borderWidth: 2,
    borderColor: "#2D7FB8",
  },
  dayText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  dayTextSelected: {
    color: "#2D7FB8",
  },
  todayButton: {
    marginTop: 10,
    alignItems: "center",
    paddingVertical: 10,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 10,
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
