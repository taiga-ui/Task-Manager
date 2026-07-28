import { StyleSheet, Text, View } from "react-native";

type Props = {
  totalMinutes: number;
  completedCount: number;
  remainingTaskCount: number;
};

const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) {
    return String(rest) + "m";
  }

  return String(hours) + "h " + String(rest) + "m";
};

const RING_SIZE = 128;
const INNER_RING_SIZE = 84;

export const SummaryCard = ({
  totalMinutes,
  completedCount,
  remainingTaskCount,
}: Props) => {
  const progress =
    completedCount / Math.max(completedCount + remainingTaskCount, 1);
  const progressWidth = RING_SIZE * progress;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>今日の積み上げ</Text>

      <View style={styles.contentRow}>
        <View style={styles.ringOuter}>
          <View style={[styles.ringProgress, { width: progressWidth }]} />
          <View style={styles.ringInner}>
            <Text style={styles.stackIcon}>⬡</Text>
          </View>
        </View>

        <View style={styles.stats}>
          <Text style={styles.mainValue}>{formatMinutes(totalMinutes)}</Text>
          <Text style={styles.label}>作業時間</Text>

          <Text style={[styles.mainValue, styles.secondary]}>
            {completedCount}件
          </Text>
          <Text style={styles.label}>完了タスク</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    padding: 16,
    shadowColor: "#1A3353",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 3,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    marginBottom: 12,
    letterSpacing: 0.4,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ringOuter: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8F4FC",
    overflow: "hidden",
  },
  ringProgress: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#66A8D8",
    opacity: 0.26,
  },
  ringInner: {
    width: INNER_RING_SIZE,
    height: INNER_RING_SIZE,
    borderRadius: INNER_RING_SIZE / 2,
    backgroundColor: "#D2E9F9",
    alignItems: "center",
    justifyContent: "center",
  },
  stackIcon: {
    fontSize: 30,
    color: "#6EA8CF",
  },
  stats: {
    alignItems: "flex-start",
    gap: 2,
    flex: 1,
    paddingLeft: 12,
  },
  mainValue: {
    fontSize: 40,
    fontWeight: "800",
    color: "#0F172A",
  },
  secondary: {
    marginTop: 6,
  },
  label: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600",
  },
});
