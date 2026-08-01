import { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTasksContext } from "@/src/hooks/TasksProvider";

export const CreateTaskScreen = () => {
  const { tasks, createNewTask, deleteTaskById } = useTasksContext();

  const [title, setTitle] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [tempSelectedDate, setTempSelectedDate] = useState(new Date());
  const [manageVisible, setManageVisible] = useState(false);
  const [manageDate, setManageDate] = useState(new Date());
  const [manageCalendarVisible, setManageCalendarVisible] = useState(false);
  const [manageCalendarMonth, setManageCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [manageTempDate, setManageTempDate] = useState(new Date());

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const canSubmit = useMemo(() => title.trim().length > 0, [title]);

  const manageDateLabel = useMemo(() => {
    return (
      manageDate.getFullYear() +
      "/" +
      String(manageDate.getMonth() + 1).padStart(2, "0") +
      "/" +
      String(manageDate.getDate()).padStart(2, "0")
    );
  }, [manageDate]);

  const tasksForManageDate = useMemo(() => {
    return tasks.filter((task) =>
      isSameDay(new Date(task.createdAt), manageDate),
    );
  }, [manageDate, tasks]);

  const manageMonthLabel = useMemo(() => {
    return (
      manageCalendarMonth.getFullYear() +
      "年" +
      (manageCalendarMonth.getMonth() + 1) +
      "月"
    );
  }, [manageCalendarMonth]);

  const manageCalendarWeeks = useMemo(() => {
    const year = manageCalendarMonth.getFullYear();
    const month = manageCalendarMonth.getMonth();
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
  }, [manageCalendarMonth]);

  const openManageCalendar = () => {
    setManageTempDate(manageDate);
    setManageCalendarMonth(
      new Date(manageDate.getFullYear(), manageDate.getMonth(), 1),
    );
    setManageCalendarVisible(true);
  };

  const confirmManageCalendar = () => {
    setManageDate(manageTempDate);
    setManageCalendarVisible(false);
  };

  const handleSetManageToday = () => {
    const today = new Date();
    setManageTempDate(today);
    setManageCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const moveManageMonth = (delta: number) => {
    setManageCalendarMonth(
      new Date(
        manageCalendarMonth.getFullYear(),
        manageCalendarMonth.getMonth() + delta,
        1,
      ),
    );
  };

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

        <Text style={styles.sectionTitle}>タスク作成</Text>
        <Text style={styles.helperText}>タスクを追加できます。</Text>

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

        <Text style={styles.sectionTitle}>タスク管理</Text>
        <Text style={styles.helperText}>
          日付ごとのタスクを確認・削除できます。
        </Text>
        <Pressable
          onPress={() => setManageVisible(true)}
          style={styles.manageButton}
        >
          <Text style={styles.manageButtonText}>日付で確認する</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={calendarVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancelCalendar}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalBackdropPress}
            onPress={handleCancelCalendar}
          />
          <View style={styles.modalSheet}>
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
          </View>
        </View>
      </Modal>

      <Modal
        visible={manageVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setManageVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalBackdropPress}
            onPress={() => setManageVisible(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalPanel}>
              <Text style={styles.modalTitle}>タスク管理</Text>
              <Pressable onPress={openManageCalendar} style={styles.dateButton}>
                <Text style={styles.dateButtonText}>{manageDateLabel}</Text>
                <Text style={styles.dateButtonSub}>日付を選択</Text>
              </Pressable>
              {tasksForManageDate.length === 0 ? (
                <Text style={styles.emptyText}>
                  この日のタスクはありません。
                </Text>
              ) : (
                <View style={styles.manageList}>
                  {tasksForManageDate.map((task) => (
                    <View key={task.id} style={styles.manageItem}>
                      <Text style={styles.manageTitle}>{task.title}</Text>
                      <Pressable
                        onPress={() => deleteTaskById(task.id)}
                        style={styles.manageDeleteButton}
                      >
                        <Text style={styles.manageDeleteText}>削除</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
              <Pressable
                onPress={() => setManageVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>閉じる</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={manageCalendarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setManageCalendarVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalBackdropPress}
            onPress={() => setManageCalendarVisible(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalPanel}>
              <Text style={styles.modalTitle}>日付</Text>
              <View style={styles.calendarHeader}>
                <Pressable
                  onPress={() => moveManageMonth(-1)}
                  style={styles.navButton}
                >
                  <Text style={styles.navButtonText}>‹</Text>
                </Pressable>
                <View style={styles.monthCenter}>
                  <Text style={styles.calendarTitle}>{manageMonthLabel}</Text>
                  <Text style={styles.monthCaret}>▾</Text>
                </View>
                <Pressable
                  onPress={() => moveManageMonth(1)}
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
              {manageCalendarWeeks.map((week, weekIndex) => (
                <View key={`week-${weekIndex}`} style={styles.weekRow}>
                  {week.map((date, index) => {
                    if (!date) {
                      return (
                        <View key={`empty-${index}`} style={styles.dayCell} />
                      );
                    }

                    const selected = isSameDay(date, manageTempDate);
                    return (
                      <Pressable
                        key={date.toISOString()}
                        onPress={() => setManageTempDate(date)}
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
              <Pressable
                onPress={handleSetManageToday}
                style={styles.todayButton}
              >
                <Text style={styles.todayButtonText}>今日の日付を設定</Text>
              </Pressable>
              <View style={styles.footerRow}>
                <Pressable
                  onPress={() => setManageCalendarVisible(false)}
                  style={styles.footerButton}
                >
                  <Text style={styles.footerButtonText}>キャンセル</Text>
                </Pressable>
                <Pressable
                  onPress={confirmManageCalendar}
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
          </View>
        </View>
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
  manageButton: {
    backgroundColor: "#E8F4FC",
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  manageButtonText: {
    color: "#2D7FB8",
    fontSize: 16,
    fontWeight: "700",
  },
  emptyText: {
    marginTop: 8,
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600",
  },
  manageList: {
    marginTop: 8,
    gap: 10,
  },
  manageItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  manageTitle: {
    flex: 1,
    marginRight: 12,
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  manageDeleteButton: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  manageDeleteText: {
    color: "#B91C1C",
    fontSize: 12,
    fontWeight: "700",
  },
  closeButton: {
    marginTop: 12,
    backgroundColor: "#58A8DA",
    borderRadius: 14,
    alignItems: "center",
    paddingVertical: 12,
  },
  closeButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.32)",
    justifyContent: "center",
    padding: 20,
  },
  modalBackdropPress: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  modalSheet: {
    zIndex: 1,
    elevation: 4,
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
