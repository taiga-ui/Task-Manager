import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Task } from "@/src/types/task";

type Props = {
  visible: boolean;
  task: Task | null;
  isLastTask?: boolean;
  context?: "personal" | "project";
  onClose: () => void;
  onSubmit: (input: {
    taskId: string;
    actualTime: number;
    comment?: string;
  }) => Promise<boolean>;
};

const ITEM_HEIGHT = 36;
const VISIBLE_ITEMS = 5;
const LOOP_COUNT = 3;

const getMessage = (context: "personal" | "project", isLastTask: boolean) => {
  if (context === "project") {
    return "ナイス！プロジェクトが進みました";
  }

  if (isLastTask) {
    return "おつかれさま！";
  }

  return "おつかれさま！";
};

export const CompletionLogModal = ({
  visible,
  task,
  isLastTask = false,
  context = "personal",
  onClose,
  onSubmit,
}: Props) => {
  const [selectedHours, setSelectedHours] = useState(0);
  const [selectedMinutes, setSelectedMinutes] = useState(0);
  const [minuteStep, setMinuteStep] = useState<1 | 5>(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hourScrollOffset, setHourScrollOffset] = useState(0);
  const [minuteScrollOffset, setMinuteScrollOffset] = useState(0);
  const hourScrollRef = useRef<ScrollView>(null);
  const minuteScrollRef = useRef<ScrollView>(null);

  const hourOptions = useMemo(
    () => Array.from({ length: 24 }, (_, index) => index),
    [],
  );
  const loopedHours = useMemo(
    () =>
      Array.from({ length: hourOptions.length * LOOP_COUNT }, (_, index) => {
        return hourOptions[index % hourOptions.length];
      }),
    [hourOptions],
  );
  const minuteOptions = useMemo(() => {
    const items: number[] = [];
    for (let value = 0; value < 60; value += minuteStep) {
      items.push(value);
    }
    return items;
  }, [minuteStep]);
  const loopedMinutes = useMemo(
    () =>
      Array.from(
        { length: minuteOptions.length * LOOP_COUNT },
        (_, index) => minuteOptions[index % minuteOptions.length],
      ),
    [minuteOptions],
  );

  useEffect(() => {
    if (!visible) {
      return;
    }

    setSelectedHours(0);
    setSelectedMinutes(0);
    setMinuteStep(5);
    setComment("");
    setSubmitting(false);
  }, [isLastTask, visible]);

  useEffect(() => {
    if (!minuteOptions.includes(selectedMinutes)) {
      setSelectedMinutes(minuteOptions[0] ?? 0);
    }
  }, [minuteOptions, selectedMinutes]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const hourIndex = hourOptions.indexOf(selectedHours);
    const minuteIndex = minuteOptions.indexOf(selectedMinutes);
    const hourLoopIndex = hourIndex + hourOptions.length;
    const minuteLoopIndex = minuteIndex + minuteOptions.length;

    const timer = setTimeout(() => {
      const hourOffset = Math.max(0, hourLoopIndex) * ITEM_HEIGHT;
      const minuteOffset = Math.max(0, minuteLoopIndex) * ITEM_HEIGHT;
      hourScrollRef.current?.scrollTo({
        y: hourOffset,
        animated: false,
      });
      minuteScrollRef.current?.scrollTo({
        y: minuteOffset,
        animated: false,
      });
      setHourScrollOffset(hourOffset);
      setMinuteScrollOffset(minuteOffset);
    }, 0);

    return () => clearTimeout(timer);
  }, [hourOptions, minuteOptions, selectedHours, selectedMinutes, visible]);

  const handleHourScrollEnd = (offsetY: number) => {
    const length = hourOptions.length;
    if (length === 0) {
      return;
    }

    const rawIndex = Math.round(offsetY / ITEM_HEIGHT);
    const normalized = ((rawIndex % length) + length) % length;
    const nextValue = hourOptions[normalized] ?? 0;
    setSelectedHours(nextValue);

    if (rawIndex < length || rawIndex >= length * 2) {
      const targetIndex = normalized + length;
      hourScrollRef.current?.scrollTo({
        y: targetIndex * ITEM_HEIGHT,
        animated: false,
      });
    }
  };

  const handleHourScroll = (offsetY: number) => {
    const length = hourOptions.length;
    if (length === 0) {
      return;
    }

    setHourScrollOffset(offsetY);
    const rawIndex = Math.round(offsetY / ITEM_HEIGHT);
    const normalized = ((rawIndex % length) + length) % length;
    const nextValue = hourOptions[normalized] ?? 0;
    if (nextValue !== selectedHours) {
      setSelectedHours(nextValue);
    }
  };

  const handleMinuteScrollEnd = (offsetY: number) => {
    const length = minuteOptions.length;
    if (length === 0) {
      return;
    }

    const rawIndex = Math.round(offsetY / ITEM_HEIGHT);
    const normalized = ((rawIndex % length) + length) % length;
    const nextValue = minuteOptions[normalized] ?? 0;
    setSelectedMinutes(nextValue);

    if (rawIndex < length || rawIndex >= length * 2) {
      const targetIndex = normalized + length;
      minuteScrollRef.current?.scrollTo({
        y: targetIndex * ITEM_HEIGHT,
        animated: false,
      });
    }
  };

  const handleMinuteScroll = (offsetY: number) => {
    const length = minuteOptions.length;
    if (length === 0) {
      return;
    }

    setMinuteScrollOffset(offsetY);
    const rawIndex = Math.round(offsetY / ITEM_HEIGHT);
    const normalized = ((rawIndex % length) + length) % length;
    const nextValue = minuteOptions[normalized] ?? 0;
    if (nextValue !== selectedMinutes) {
      setSelectedMinutes(nextValue);
    }
  };

  const message = getMessage(context, isLastTask);

  const getItemStyle = (index: number, offsetY: number) => {
    const centerIndex = Math.round(offsetY / ITEM_HEIGHT);
    const isCenter = index === centerIndex;

    return {
      color: isCenter ? "#0F172A" : "#CBD5E1",
      fontWeight: isCenter ? "800" : "600",
    } as const;
  };

  const handleSubmit = async () => {
    if (!task || submitting) {
      return;
    }

    setSubmitting(true);

    const actualTime = selectedHours * 60 + selectedMinutes;

    const ok = await onSubmit({
      taskId: task.id,
      actualTime,
      comment: comment.trim() || undefined,
    });

    if (ok) {
      setTimeout(() => {
        setSubmitting(false);
        onClose();
      }, 260);

      return;
    }

    setSubmitting(false);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop} pointerEvents="box-none">
        <Pressable style={styles.backdropPress} onPress={onClose} />
        <View style={styles.panel}>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </Pressable>
          <Text style={styles.heading}>{message}</Text>
          <Text style={styles.taskTitle}>{task?.title}</Text>

          <View style={styles.timeHeaderRow}>
            <View style={styles.stepToggle}>
              {[1, 5].map((step) => (
                <Pressable
                  key={step}
                  onPress={() => setMinuteStep(step as 1 | 5)}
                  style={[
                    styles.stepButton,
                    minuteStep === step && styles.stepButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.stepText,
                      minuteStep === step && styles.stepTextActive,
                    ]}
                  >
                    {step}分
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.pickerRow}>
            <View style={styles.pickerColumnBox}>
              <ScrollView
                ref={hourScrollRef}
                showsVerticalScrollIndicator={false}
                style={styles.pickerScroll}
                snapToInterval={ITEM_HEIGHT}
                snapToAlignment="center"
                decelerationRate="fast"
                contentContainerStyle={styles.pickerContent}
                scrollEventThrottle={16}
                onScroll={(event) =>
                  handleHourScroll(event.nativeEvent.contentOffset.y)
                }
                onMomentumScrollEnd={(event) =>
                  handleHourScrollEnd(event.nativeEvent.contentOffset.y)
                }
              >
                {loopedHours.map((value, index) => (
                  <View key={`h-${index}`} style={styles.pickerItem}>
                    <Text
                      style={[
                        styles.pickerItemText,
                        getItemStyle(index, hourScrollOffset),
                      ]}
                    >
                      {value}時間
                    </Text>
                  </View>
                ))}
              </ScrollView>
              <View style={styles.pickerHighlight} pointerEvents="none" />
            </View>
            <View style={styles.pickerColumnBox}>
              <ScrollView
                ref={minuteScrollRef}
                showsVerticalScrollIndicator={false}
                style={styles.pickerScroll}
                snapToInterval={ITEM_HEIGHT}
                snapToAlignment="center"
                decelerationRate="fast"
                contentContainerStyle={styles.pickerContent}
                scrollEventThrottle={16}
                onScroll={(event) =>
                  handleMinuteScroll(event.nativeEvent.contentOffset.y)
                }
                onMomentumScrollEnd={(event) =>
                  handleMinuteScrollEnd(event.nativeEvent.contentOffset.y)
                }
              >
                {loopedMinutes.map((value, index) => (
                  <View key={`m-${index}`} style={styles.pickerItem}>
                    <Text
                      style={[
                        styles.pickerItemText,
                        getItemStyle(index, minuteScrollOffset),
                      ]}
                    >
                      {String(value).padStart(2, "0")}分
                    </Text>
                  </View>
                ))}
              </ScrollView>
              <View style={styles.pickerHighlight} pointerEvents="none" />
            </View>
          </View>

          <Text style={styles.label}>一言コメント（任意）</Text>
          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="短くメモできます"
            style={styles.input}
            maxLength={60}
          />

          <Pressable style={styles.submitButton} onPress={handleSubmit}>
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>完了！</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.32)",
    justifyContent: "center",
    padding: 20,
  },
  backdropPress: {
    ...StyleSheet.absoluteFillObject,
  },
  panel: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#0F172A",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 24,
    elevation: 5,
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
  },
  closeButtonText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#64748B",
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F172A",
  },
  taskTitle: {
    marginTop: 10,
    fontSize: 26,
    fontWeight: "700",
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
  },
  timeHeaderRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  stepToggle: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 999,
    padding: 2,
  },
  stepButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  stepButtonActive: {
    backgroundColor: "#FFFFFF",
  },
  stepText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
  },
  stepTextActive: {
    color: "#0F172A",
  },
  pickerRow: {
    marginTop: 12,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
  },
  pickerScroll: {
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
  },
  pickerColumnBox: {
    width: 120,
    alignItems: "center",
    position: "relative",
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  pickerContent: {
    paddingVertical: ITEM_HEIGHT * 2,
  },
  pickerItem: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  pickerItemText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#94A3B8",
    minWidth: 72,
    textAlign: "center",
  },
  pickerItemTextActive: {
    color: "#0F172A",
    fontWeight: "800",
  },
  pickerHighlight: {
    position: "absolute",
    left: 0,
    right: 0,
    top: ITEM_HEIGHT * 2,
    height: ITEM_HEIGHT,
    borderRadius: 12,
    backgroundColor: "rgba(226, 232, 240, 0.4)",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
  },
  submitButton: {
    marginTop: 18,
    backgroundColor: "#58A8DA",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
