import { useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import PagerView from "react-native-pager-view";
import { SafeAreaView } from "react-native-safe-area-context";

import { ContributionCalendar } from "@/src/components/logs/ContributionCalendar";
import { ProgressSummaryCard } from "@/src/components/logs/ProgressSummaryCard";
import { StatsCard } from "@/src/components/logs/StatsCard";
import { TimelineDateHeader } from "@/src/components/logs/TimelineDateHeader";
import { TimelineItem } from "@/src/components/logs/TimelineItem";
import {
  getReportStats,
  getReportSummaries,
  getTimelineLogs,
} from "@/src/services/reportService";

const tabItems = [{ label: "記録" }, { label: "タイムライン" }];

export const LogsScreen = () => {
  const pagerRef = useRef<PagerView>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const summaries = useMemo(() => getReportSummaries(), []);
  const stats = useMemo(() => getReportStats(), []);
  const timelineLogs = useMemo(() => getTimelineLogs(), []);

  const groupedTimeline = useMemo(() => {
    const map = new Map<string, typeof timelineLogs>();

    timelineLogs.forEach((log) => {
      const current = map.get(log.dateKey);
      if (current) {
        current.push(log);
      } else {
        map.set(log.dateKey, [log]);
      }
    });

    return Array.from(map.entries()).map(([dateKey, items]) => ({
      dateKey,
      label: items[0]?.dateLabel ?? dateKey,
      items,
    }));
  }, [timelineLogs]);

  const onTabPress = (index: number) => {
    pagerRef.current?.setPage(index);
    setSelectedIndex(index);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>レポート</Text>
      </View>

      <View style={styles.tabs}>
        {tabItems.map((item, index) => {
          const active = index === selectedIndex;
          return (
            <Pressable
              key={item.label}
              onPress={() => onTabPress(index)}
              style={styles.tabButton}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {item.label}
              </Text>
              <View
                style={[
                  styles.tabIndicator,
                  active && styles.tabIndicatorActive,
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(event) => setSelectedIndex(event.nativeEvent.position)}
      >
        <ScrollView key="record" contentContainerStyle={styles.pageContent}>
          <View style={styles.summaryRow}>
            {summaries.map((item) => (
              <ProgressSummaryCard
                key={item.label}
                label={item.label}
                percentage={item.percentage}
              />
            ))}
          </View>

          <ContributionCalendar />

          <View style={styles.statsSection}>
            <View style={styles.statsRow}>
              <StatsCard
                label="累計作業時間"
                value={`${Math.round(stats.totalWorkMinutes / 60)}時間`}
              />
              <StatsCard
                label="累計完了件数"
                value={`${stats.totalCompletedCount}件`}
              />
            </View>
          </View>
        </ScrollView>

        <ScrollView key="timeline" contentContainerStyle={styles.pageContent}>
          <View style={styles.timelineList}>
            {groupedTimeline.map((group) => (
              <View key={group.dateKey}>
                <TimelineDateHeader label={group.label} />
                {group.items.map((item) => (
                  <TimelineItem
                    key={item.id}
                    timeLabel={item.timeLabel}
                    taskName={item.taskName}
                    workTimeLabel={item.workTimeLabel}
                    comment={item.comment}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </PagerView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F9FC",
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.6,
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5EDF6",
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    paddingTop: 4,
    paddingBottom: 12,
  },
  tabText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#94A3B8",
  },
  tabTextActive: {
    color: "#0F172A",
  },
  tabIndicator: {
    marginTop: 12,
    height: 3,
    width: "100%",
    borderRadius: 999,
    backgroundColor: "transparent",
  },
  tabIndicatorActive: {
    backgroundColor: "#4A9DE8",
  },
  pager: {
    flex: 1,
  },
  pageContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 100,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  statsSection: {
    marginTop: 14,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  timelineList: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingBottom: 4,
  },
});
