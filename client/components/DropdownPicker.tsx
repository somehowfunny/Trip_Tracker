import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  FlatList,
  SafeAreaView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface DropdownOption {
  label: string;
  value: string;
}

interface DropdownPickerProps {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  options: DropdownOption[];
  selectedValue: string | null;
  onValueChange: (value: string) => void;
  placeholder?: string;
  testID?: string;
}

export function DropdownPicker({
  label,
  icon,
  options,
  selectedValue,
  onValueChange,
  placeholder = "Select...",
  testID,
}: DropdownPickerProps) {
  const { theme } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);

  const selectedOption = options.find((opt) => opt.value === selectedValue);

  const handleSelect = (value: string) => {
    onValueChange(value);
    setModalVisible(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Feather name={icon} size={16} color={theme.textSecondary} />
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          {label}
        </ThemedText>
      </View>

      <Pressable
        style={[
          styles.selector,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.border,
          },
        ]}
        onPress={() => setModalVisible(true)}
        testID={testID}
      >
        <ThemedText
          type="body"
          style={[
            styles.selectorText,
            { color: selectedOption ? theme.text : theme.textSecondary },
          ]}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </ThemedText>
        <Feather name="chevron-down" size={20} color={theme.textSecondary} />
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <SafeAreaView style={styles.modalSafeArea}>
            <View
              style={[
                styles.modalContent,
                { backgroundColor: theme.backgroundRoot },
              ]}
            >
              <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                <ThemedText type="h4" style={styles.modalTitle}>
                  {label}
                </ThemedText>
                <Pressable
                  onPress={() => setModalVisible(false)}
                  hitSlop={12}
                >
                  <Feather name="x" size={24} color={theme.text} />
                </Pressable>
              </View>

              <FlatList
                data={options}
                keyExtractor={(item) => item.value}
                renderItem={({ item }) => (
                  <Pressable
                    style={[
                      styles.optionItem,
                      {
                        backgroundColor:
                          item.value === selectedValue
                            ? theme.accent
                            : "transparent",
                      },
                    ]}
                    onPress={() => handleSelect(item.value)}
                  >
                    <ThemedText
                      type="body"
                      style={[
                        styles.optionText,
                        {
                          color:
                            item.value === selectedValue
                              ? theme.buttonText
                              : theme.text,
                          fontWeight:
                            item.value === selectedValue ? "600" : "400",
                        },
                      ]}
                    >
                      {item.label}
                    </ThemedText>
                    {item.value === selectedValue ? (
                      <Feather name="check" size={20} color={theme.buttonText} />
                    ) : null}
                  </Pressable>
                )}
                contentContainerStyle={styles.optionsList}
              />
            </View>
          </SafeAreaView>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  label: {
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "600",
  },
  selector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
  },
  selectorText: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalSafeArea: {
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    maxHeight: "50%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontWeight: "600",
  },
  optionsList: {
    padding: Spacing.sm,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
  },
  optionText: {},
});
