import React, { useRef, useState, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Svg, { Path } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface SignatureCanvasProps {
  label: string;
  onSignatureChange: (hasSignature: boolean, pathData: string) => void;
  disabled?: boolean;
  initialPath?: string;
}

export function SignatureCanvas({
  label,
  onSignatureChange,
  disabled = false,
  initialPath,
}: SignatureCanvasProps) {
  const { theme } = useTheme();
  const [paths, setPaths] = useState<string[]>(initialPath ? [initialPath] : []);
  const [currentPath, setCurrentPath] = useState<string>("");
  const pathRef = useRef<string>("");
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const updateSignature = useCallback(
    (newPaths: string[], current: string) => {
      const allPaths = [...newPaths, current].filter(Boolean).join(" ");
      const hasSignature = allPaths.length > 0;
      onSignatureChange(hasSignature, allPaths);
    },
    [onSignatureChange]
  );

  const handleBegin = useCallback((x: number, y: number) => {
    pathRef.current = `M${x},${y}`;
    setCurrentPath(pathRef.current);
  }, []);

  const handleUpdate = useCallback((x: number, y: number) => {
    pathRef.current += ` L${x},${y}`;
    setCurrentPath(pathRef.current);
  }, []);

  const handleEnd = useCallback(() => {
    if (pathRef.current) {
      setPaths((prev) => {
        const newPaths = [...prev, pathRef.current];
        updateSignature(newPaths, "");
        return newPaths;
      });
      pathRef.current = "";
      setCurrentPath("");
    }
  }, [updateSignature]);

  const panGesture = Gesture.Pan()
    .enabled(!disabled)
    .onBegin((event) => {
      scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
      runOnJS(handleBegin)(event.x, event.y);
    })
    .onUpdate((event) => {
      runOnJS(handleUpdate)(event.x, event.y);
    })
    .onEnd(() => {
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      runOnJS(handleEnd)();
    });

  const allPathsString = [...paths, currentPath].filter(Boolean).join(" ");

  return (
    <View style={styles.container}>
      <ThemedText
        style={[styles.label, { color: theme.textSecondary }]}
        type="small"
      >
        {label}
      </ThemedText>
      <Animated.View style={animatedStyle}>
        <GestureDetector gesture={panGesture}>
          <View
            style={[
              styles.canvas,
              {
                backgroundColor: disabled
                  ? theme.backgroundDefault
                  : theme.signatureCanvas,
                borderColor: theme.signatureBorder,
              },
            ]}
          >
            <Svg style={StyleSheet.absoluteFill}>
              <Path
                d={allPathsString}
                stroke={theme.text}
                strokeWidth={2}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            {paths.length === 0 && !currentPath && !disabled ? (
              <View style={styles.placeholder}>
                <ThemedText
                  style={[styles.placeholderText, { color: theme.textSecondary }]}
                  type="small"
                >
                  Sign here
                </ThemedText>
              </View>
            ) : null}
          </View>
        </GestureDetector>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  label: {
    marginBottom: Spacing.sm,
    textAlign: "center",
    fontWeight: "600",
  },
  canvas: {
    flex: 1,
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    minHeight: 100,
  },
  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    opacity: 0.5,
  },
});
