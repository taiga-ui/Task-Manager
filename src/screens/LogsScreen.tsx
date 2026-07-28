import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTasksContext } from "@/src/hooks/TasksProvider";

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return h + ":" + m;
};

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const startOfWeek = (date: Date) => {
  const day = date.getDay();
  const diff = (day + 6) % 7;
  const base = startOfDay(date);
  base.setDate(base.getDate() - diff);
  return base;
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const LogsScreen = () => {
  const { logs, taskTitleMap } = useTasksContext();
  const [metric, setMetric] = useState<"time" | "count">("time");

  const sortedLogs = useMemo(
    () =>
      [...logs].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [logs],
  );

  const todayMinutes = useMemo(() => {
    const today = startOfDay(new Date());
    return sortedLogs
      .filter((log) => isSameDay(new Date(log.createdAt), today))
      .reduce((sum, log) => sum + log.actualTime, 0);
  }, [sortedLogs]);

  const todayCount = useMemo(() => {
    const today = startOfDay(new Date());
    return sortedLogs.filter((log) => isSameDay(new Date(log.createdAt), today))
      .length;
  }, [sortedLogs]);

  const weekMinutes = useMemo(() => {
    const today = new Date();
    const start = startOfWeek(today);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return sortedLogs
      .filter((log) => {
        const d = new Date(log.createdAt);
        return d >= start && d < end;
      })
      .reduce((sum, log) => sum + log.actualTime, 0);
  }, [sortedLogs]);

  const weekCount = useMemo(() => {
    const today = new Date();
    const start = startOfWeek(today);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return sortedLogs.filter((log) => {
      const d = new Date(log.createdAt);
      return d >= start && d < end;
    }).length;
  }, [sortedLogs]);

  const totalMinutes = useMemo(
    () => sortedLogs.reduce((sum, log) => sum + log.actualTime, 0),
    [sortedLogs],
  );

  const totalCount = useMemo(() => sortedLogs.length, [sortedLogs]);

  const formatHours = (minutes: number) => {
    const hours = minutes / 60;
    return String(Math.round(hours));
  };

  const formatTodayTime = (minutes: number) => {
    if (minutes < 60) {
      return String(minutes) + "分";
    }

    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (rest === 0) {
      return String(hours) + "時間";
    }

    return String(hours) + "時間" + String(rest) + "分";
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = ["日", "月", "火", "水", "木", "金", "土"][date.getDay()];
    return String(month) + "月" + String(day) + "日(" + weekday + ")";
  };

  const formatDateHeader = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = ["日", "月", "火", "水", "木", "金", "土"][date.getDay()];
    return String(month) + "月" + String(day) + "日（" + weekday + "）";
  };

  const chartData = useMemo(() => {
    const today = startOfDay(new Date());
    const days = Array.from({ length: 7 }, (_, index) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - index));
      return d;
    });

    return days.map((date) => {
      const dailyLogs = sortedLogs.filter((log) =>
        isSameDay(new Date(log.createdAt), date),
      );
      const value =
        metric === "time"
          ? dailyLogs.reduce((sum, log) => sum + log.actualTime, 0)
          : dailyLogs.length;

      const labelDate = `${date.getMonth() + 1}/${date.getDate()}`;
      const labelDay = ["日", "月", "火", "水", "木", "金", "土"][
        date.getDay()
      ];
      const color = "#5CA9DA";
      return { labelDate, labelDay, value, color };
    });
  }, [metric, sortedLogs]);

  const maxRawValue = useMemo(
    () => Math.max(0, ...chartData.map((item) => item.value)),
    [chartData],
  );

  const yAxisTicks = useMemo(() => {
    if (metric === "time") {
      const maxHours = Math.max(4, Math.ceil(maxRawValue / 60));
      // 4の倍数の時間に切り上げて、メモリが常に整数の時間になるようにする
      const roundedMaxHours = Math.ceil(maxHours / 4) * 4;
      const stepMins = (roundedMaxHours * 60) / 4;
      return [roundedMaxHours * 60, stepMins * 3, stepMins * 2, stepMins, 0];
    } else {
      const maxCount = Math.max(4, Math.ceil(maxRawValue / 4) * 4);
      return [
        maxCount,
        (maxCount * 3) / 4,
        (maxCount * 2) / 4,
        maxCount / 4,
        0,
      ];
    }
  }, [maxRawValue, metric]);

  const formatYAxisTick = (tick: number) => {
    if (metric === "time") {
      if (tick === 0) return "0分";
      const h = Math.floor(tick / 60);
      const m = tick % 60;
      if (h > 0 && m > 0) return `${h}時間${m}分`;
      if (h > 0) return `${h}時間`;
      return `${m}分`;
    } else {
      return `${tick}件`;
    }
  };

  const groupedLogs = useMemo(() => {
    const map = new Map<string, typeof sortedLogs>();

    sortedLogs.forEach((log) => {
      const key = formatDateHeader(log.createdAt);
      const current = map.get(key);
      if (current) {
        current.push(log);
      } else {
        map.set(key, [log]);
      }
    });

    return Array.from(map.entries()).map(([dateLabel, items]) => ({
      dateLabel,
      items,
    }));
  }, [sortedLogs]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.heading}>積み上げ</Text>
          <View style={styles.segmented}>
            {[
              { key: "time", label: "時間" },
              { key: "count", label: "件数" },
            ].map((item) => (
              <Pressable
                key={item.key}
                onPress={() => setMetric(item.key as "time" | "count")}
                style={[
                  styles.segment,
                  metric === item.key && styles.segmentActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    metric === item.key && styles.segmentTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>今日</Text>
            <Text style={styles.summaryValue} numberOfLines={1}>
              {metric === "time"
                ? formatTodayTime(todayMinutes)
                : `${todayCount}件`}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>今週</Text>
            <Text style={styles.summaryValue} numberOfLines={1}>
              {metric === "time"
                ? `${formatHours(weekMinutes)}時間`
                : `${weekCount}件`}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>累計</Text>
            <Text style={styles.summaryValue} numberOfLines={1}>
              {metric === "time"
                ? `${formatHours(totalMinutes)}時間`
                : `${totalCount}件`}
            </Text>
          </View>
        </View>

        <View style={styles.chartCard}>
          <View style={styles.chartContainer}>
            <View style={styles.yAxis}>
              {yAxisTicks.map((tick, i) => (
                <Text key={i} style={styles.yAxisLabel} numberOfLines={1}>
                  {formatYAxisTick(tick)}
                </Text>
              ))}
            </View>
            <View style={styles.chartContent}>
              <View style={styles.gridLines}>
                {yAxisTicks.map((_, i) => (
                  <View key={`grid-${i}`} style={styles.gridLine} />
                ))}
              </View>
              <View style={styles.chartBars}>
                {chartData.map((item, index) => {
                  const maxTickValue = yAxisTicks[0];
                  const heightPercent =
                    maxTickValue > 0 ? (item.value / maxTickValue) * 100 : 0;
                  return (
                    <View key={index} style={styles.chartItem}>
                      <View
                        style={[
                          styles.chartBar,
                          {
                            height: `${heightPercent}%`,
                            backgroundColor: item.color,
                          },
                        ]}
                      />
                      <View style={styles.chartXLabels}>
                        <Text style={styles.chartLabelDate}>
                          {item.labelDate}
                        </Text>
                        <Text style={styles.chartLabelDay}>
                          {item.labelDay}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>積み上げログ</Text>
          {sortedLogs.length === 0 ? (
            <Text style={styles.empty}>まだログがありません。</Text>
          ) : (
            groupedLogs.map((group) => (
              <View key={group.dateLabel} style={styles.logGroup}>
                <Text style={styles.logGroupDate}>{group.dateLabel}</Text>
                <View style={styles.logGroupBody}>
                  <View style={styles.logList}>
                    {group.items.map((log) => (
                      <View key={log.id} style={styles.logRow}>
                        <View style={styles.logContent}>
                          <Text style={styles.logTitle}>
                            {formatTime(log.createdAt)}{" "}
                            {taskTitleMap.get(log.taskId) ?? "タスク"} (
                            {log.actualTime}分)
                          </Text>
                          {log.comment ? (
                            <Text style={styles.logComment}>{log.comment}</Text>
                          ) : null}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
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
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heading: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0F172A",
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    borderRadius: 999,
    padding: 4,
  },
  segment: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  segmentActive: {
    backgroundColor: "#FFFFFF",
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  segmentTextActive: {
    color: "#0F172A",
  },
  summaryCard: {
    marginTop: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    shadowColor: "#1E293B",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 14,
    elevation: 2,
  },
  summaryItem: {
    flex: 1,
    minWidth: 0,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  summaryValue: {
    marginTop: 6,
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
  chartCard: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    paddingBottom: 36,
  },
  chartContainer: {
    flexDirection: "row",
    height: 160,
  },
  yAxis: {
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingRight: 8,
    width: 48,
  },
  yAxisLabel: {
    fontSize: 10,
    color: "#C1C5CB",
  },
  chartContent: {
    flex: 1,
    position: "relative",
  },
  gridLines: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
  },
  gridLine: {
    height: 1,
    backgroundColor: "#F1F5F9",
  },
  chartBars: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 8,
  },
  chartItem: {
    alignItems: "center",
    width: "14%",
    height: "100%",
    justifyContent: "flex-end",
  },
  chartBar: {
    width: 20,
  },
  chartXLabels: {
    position: "absolute",
    bottom: -32,
    alignItems: "center",
  },
  chartLabelDate: {
    fontSize: 10,
    color: "#64748B",
  },
  chartLabelDay: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 2,
  },
  timelineCard: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },
  logGroup: {
    marginTop: 6,
  },
  logGroupDate: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
    marginBottom: 6,
  },
  logGroupBody: {
    position: "relative",
  },
  logList: {
    gap: 12,
  },
  logRow: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  logContent: {
    gap: 4,
  },
  logTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  logComment: {
    marginTop: 2,
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },
  empty: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 8,
  },
});
