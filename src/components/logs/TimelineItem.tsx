import { StyleSheet, Text, View } from "react-native";

type Props = {
  timeLabel: string;
  taskName: string;
  workTimeLabel: string;
  comment?: string;
};

export const TimelineItem = ({
  timeLabel,
  taskName,
  workTimeLabel,
  comment,
}: Props) => {
  return (
    <View style={styles.row}>
      <View style={styles.markerColumn}>
        <View style={styles.line} />
        <View style={styles.marker} />
        <View style={styles.line} />
      </View>
      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={styles.time}>{timeLabel}</Text>
          <Text style={styles.workTime}>{workTimeLabel}</Text>
        </View>
        <Text style={styles.taskName}>{taskName}</Text>
        {comment ? <Text style={styles.comment}>{comment}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 14,
  },
  markerColumn: {
    width: 20,
    alignItems: "center",
  },
  line: {
    width: 1,
    flex: 1,
    backgroundColor: "#DCE7F4",
  },
  marker: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#7FB5E8",
    marginVertical: 4,
  },
  content: {
    flex: 1,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EAF0F6",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  time: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  workTime: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1976D2",
  },
  taskName: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  comment: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: "#64748B",
  },
});
