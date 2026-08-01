import { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  getCalendarMonthData,
  getCalendarMonthOptions,
} from "@/src/services/reportService";
import { CalendarCell } from "@/src/types/report";

const CELL_COLORS: Record<number, string> = {
  0: "#F1F5F9",
  1: "#E0F2FE",
  2: "#BAE6FD",
  3: "#7DD3FC",
  4: "#38BDF8",
  5: "#2563EB",
};

const normalizeMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const getMonthLabel = (date: Date) =>
  `${date.getFullYear()}年${date.getMonth() + 1}月`;

const getTextColor = (cell: CalendarCell) => {
  if (cell.level >= 4) {
    return "#FFFFFF";
  }

  return cell.isCurrentMonth ? "#0F172A" : "#CBD5E1";
};

type PickerProps = {
  visible: boolean;
  year: number;
  month: number;
  onClose: () => void;
  onConfirm: (year: number, month: number) => void;
};

const YearMonthPickerModal = ({
  visible,
  year,
  month,
  onClose,
  onConfirm,
}: PickerProps) => {
  const [draftYear, setDraftYear] = useState(year);
  const [draftMonth, setDraftMonth] = useState(month);

  useEffect(() => {
    if (visible) {
      setDraftYear(year);
      setDraftMonth(month);
    }
  }, [visible, year, month]);

  const years = useMemo(() => {
    return Array.from(
      new Set(getCalendarMonthOptions().map((option) => option.year)),
    );
  }, []);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />

        <View style={styles.modalSheet}>
          <Text style={styles.modalTitle}>年月を選択</Text>

          <View style={styles.pickerColumns}>
            <ScrollView
              style={styles.pickerColumn}
              contentContainerStyle={styles.pickerContent}
              showsVerticalScrollIndicator={false}
            >
              {years.map((value) => {
                const active = value === draftYear;
                return (
                  <Pressable
                    key={value}
                    onPress={() => setDraftYear(value)}
                    style={[
                      styles.pickerItem,
                      active && styles.pickerItemActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pickerItemText,
                        active && styles.pickerItemTextActive,
                      ]}
                    >
                      {value}年
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              style={styles.pickerColumn}
              contentContainerStyle={styles.pickerContent}
              showsVerticalScrollIndicator={false}
            >
              {Array.from({ length: 12 }, (_, index) => index + 1).map(
                (value) => {
                  const active = value === draftMonth;
                  return (
                    <Pressable
                      key={value}
                      onPress={() => setDraftMonth(value)}
                      style={[
                        styles.pickerItem,
                        active && styles.pickerItemActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pickerItemText,
                          active && styles.pickerItemTextActive,
                        ]}
                      >
                        {value}月
                      </Text>
                    </Pressable>
                  );
                },
              )}
            </ScrollView>
          </View>

          <View style={styles.modalActions}>
            <Pressable
              onPress={onClose}
              style={[styles.modalButton, styles.modalButtonGhost]}
            >
              <Text style={styles.modalButtonGhostText}>キャンセル</Text>
            </Pressable>
            <Pressable
              onPress={() => onConfirm(draftYear, draftMonth)}
              style={[styles.modalButton, styles.modalButtonPrimary]}
            >
              <Text style={styles.modalButtonPrimaryText}>決定</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export const ContributionCalendar = () => {
  const [selectedMonth, setSelectedMonth] = useState(() =>
    normalizeMonth(new Date()),
  );
  const [pickerVisible, setPickerVisible] = useState(false);

  const monthData = useMemo(
    () => getCalendarMonthData(selectedMonth),
    [selectedMonth],
  );

  const weeks = useMemo(() => {
    const grouped: CalendarCell[][] = [];
    for (let index = 0; index < monthData.cells.length; index += 7) {
      grouped.push(monthData.cells.slice(index, index + 7));
    }
    return grouped;
  }, [monthData.cells]);

  const goMonth = (offset: number) => {
    setSelectedMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + offset, 1),
    );
  };

  const handleConfirm = (year: number, month: number) => {
    setSelectedMonth(new Date(year, month - 1, 1));
    setPickerVisible(false);
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Pressable
          hitSlop={10}
          onPress={() => goMonth(-1)}
          style={styles.navButton}
        >
          <Text style={styles.navIcon}>‹</Text>
        </Pressable>

        <Pressable
          onPress={() => setPickerVisible(true)}
          style={styles.monthButton}
        >
          <Text style={styles.monthLabel}>{getMonthLabel(selectedMonth)}</Text>
          <Text style={styles.monthChevron}>⌄</Text>
        </Pressable>

        <Pressable
          hitSlop={10}
          onPress={() => goMonth(1)}
          style={styles.navButton}
        >
          <Text style={styles.navIcon}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekdaysRow}>
        {monthData.weekdays.map((weekday) => (
          <Text key={weekday} style={styles.weekdayLabel}>
            {weekday}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((cell, cellIndex) => {
              if (
                !cell.isCurrentMonth ||
                cell.day === null ||
                cell.date === null
              ) {
                return (
                  <View
                    key={`empty-${weekIndex}-${cellIndex}`}
                    style={styles.cellEmpty}
                  />
                );
              }

              return (
                <Pressable
                  key={cell.date}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: CELL_COLORS[cell.level],
                      borderColor: cell.isToday ? "#2F80ED" : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[styles.cellText, { color: getTextColor(cell) }]}
                  >
                    {cell.day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.legendRow}>
        <Text style={styles.legendText}>0%</Text>
        <View style={styles.legendSwatches}>
          {[0, 1, 2, 3, 4, 5].map((level) => (
            <View
              key={level}
              style={[
                styles.legendSwatch,
                { backgroundColor: CELL_COLORS[level] },
              ]}
            />
          ))}
        </View>
        <Text style={styles.legendText}>100%</Text>
      </View>

      <YearMonthPickerModal
        visible={pickerVisible}
        year={selectedMonth.getFullYear()}
        month={selectedMonth.getMonth() + 1}
        onClose={() => setPickerVisible(false)}
        onConfirm={handleConfirm}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    shadowColor: "#1E293B",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  navButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  navIcon: {
    fontSize: 26,
    lineHeight: 26,
    color: "#334155",
    fontWeight: "700",
  },
  monthButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  monthChevron: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 1,
  },
  weekdaysRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: "center",
    fontSize: 12,
    color: "#64748B",
    fontWeight: "700",
  },
  grid: {
    gap: 6,
  },
  weekRow: {
    flexDirection: "row",
    gap: 6,
  },
  cellEmpty: {
    flex: 1,
    aspectRatio: 1,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  cellText: {
    fontSize: 13,
    fontWeight: "700",
  },
  legendRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendText: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "700",
  },
  legendSwatches: {
    flexDirection: "row",
    gap: 6,
    flex: 1,
  },
  legendSwatch: {
    flex: 1,
    height: 8,
    borderRadius: 999,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#1E293B",
    shadowOpacity: 0.14,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 24,
    elevation: 4,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 16,
  },
  pickerColumns: {
    flexDirection: "row",
    gap: 10,
    maxHeight: 240,
  },
  pickerColumn: {
    flex: 1,
  },
  pickerContent: {
    gap: 8,
    paddingBottom: 4,
  },
  pickerItem: {
    minHeight: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
  pickerItemActive: {
    backgroundColor: "#E8F2FF",
  },
  pickerItemText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "700",
  },
  pickerItemTextActive: {
    color: "#0F172A",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modalButtonGhost: {
    backgroundColor: "#F8FAFC",
  },
  modalButtonGhostText: {
    color: "#0F172A",
    fontSize: 14,
    fontWeight: "700",
  },
  modalButtonPrimary: {
    backgroundColor: "#2F80ED",
  },
  modalButtonPrimaryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
