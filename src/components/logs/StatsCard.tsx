import { StyleSheet, Text, View } from "react-native";

type Props = {
  label: string;
  value: string;
};

export const StatsCard = ({ label, value }: Props) => {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E5EDF6",
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  value: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
});
