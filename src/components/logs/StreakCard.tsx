import { StyleSheet, Text, View } from "react-native";

type Props = {
  streakDays: number;
};

export const StreakCard = ({ streakDays }: Props) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Streak</Text>
      <Text style={styles.value}>🔥 {streakDays}日連続</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#1E293B",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  value: {
    marginTop: 10,
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
});
