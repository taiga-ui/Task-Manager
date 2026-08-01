import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const SettingsScreen = () => {
  const [displayName, setDisplayName] = useState("あなた");
  const [notifyEnabled, setNotifyEnabled] = useState(true);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>設定</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>基本設定</Text>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>表示名</Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="例: たけし"
              style={styles.input}
            />
          </View>
          <View style={styles.rowInline}>
            <View>
              <Text style={styles.rowTitle}>通知</Text>
              <Text style={styles.rowDesc}>完了リマインドを1日1回送信</Text>
            </View>
            <Switch value={notifyEnabled} onValueChange={setNotifyEnabled} />
          </View>
          <Pressable style={styles.saveButton}>
            <Text style={styles.saveButtonText}>保存</Text>
          </Pressable>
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
    paddingBottom: 120,
    gap: 14,
  },
  heading: {
    fontSize: 35,
    fontWeight: "800",
    color: "#0F172A",
  },
  card: {
    marginTop: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#1E293B",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
  },
  row: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  rowInline: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  rowDesc: {
    marginTop: 4,
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },
  input: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#FFFFFF",
  },
  saveButton: {
    marginTop: 12,
    backgroundColor: "#5CA9DA",
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 10,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
});
