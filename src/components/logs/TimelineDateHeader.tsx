import { StyleSheet, Text, View } from "react-native";

type Props = {
  label: string;
};

export const TimelineDateHeader = ({ label }: Props) => {
  return (
    <View style={styles.row}>
      <View style={styles.rule} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 14,
    paddingBottom: 8,
  },
  rule: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5EDF6",
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
  },
});
