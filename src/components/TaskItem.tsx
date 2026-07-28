import { Pressable, StyleSheet, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";

type Props = {
  title: string;
  onPressComplete: () => void;
  onDelete: () => void;
};

export const TaskItem = ({ title, onPressComplete, onDelete }: Props) => {
  const renderRightActions = () => (
    <Pressable onPress={onDelete} style={styles.deleteAction}>
      <Text style={styles.deleteText}>削除</Text>
    </Pressable>
  );

  return (
    <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
      <View style={styles.card}>
        <View style={styles.rowTop}>
          <Text style={styles.title}>{title}</Text>
        </View>

        <View style={styles.footer}>
          <Pressable onPress={onPressComplete} style={styles.startButton}>
            <Text style={styles.startButtonText}>完了する</Text>
          </Pressable>
        </View>
      </View>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#1E293B",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 2,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },
  footer: {
    marginTop: 10,
    alignItems: "flex-end",
  },
  startButton: {
    backgroundColor: "#7EC3EC",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  startButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  deleteAction: {
    width: 84,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EF4444",
    borderRadius: 14,
    marginBottom: 10,
  },
  deleteText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});
