import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';

interface DPadProps {
  onForward: () => void;
  onBackward: () => void;
  onLeft: () => void;
  onRight: () => void;
  onStop: () => void;
  disabled?: boolean;
}

function PadButton({
  label,
  onPress,
  size = 80,
  disabled,
  color,
}: {
  label: string;
  onPress: () => void;
  size?: number;
  disabled?: boolean;
  color: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 4,
          backgroundColor: disabled ? '#555' : color,
          opacity: pressed ? 0.7 : disabled ? 0.5 : 1,
        },
      ]}
    >
      <ThemedText style={[styles.buttonLabel, disabled && styles.disabledLabel]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export default function DPad({
  onForward,
  onBackward,
  onLeft,
  onRight,
  onStop,
  disabled,
}: DPadProps) {
  return (
    <View style={styles.container}>
      {/* Row 1: Up */}
      <View style={styles.row}>
        <View style={styles.spacer} />
        <PadButton
          label="▲"
          onPress={onForward}
          color="#4CAF50"
          disabled={disabled}
        />
        <View style={styles.spacer} />
      </View>

      {/* Row 2: Left - Stop - Right */}
      <View style={styles.row}>
        <PadButton label="◀" onPress={onLeft} color="#2196F3" disabled={disabled} />
        <PadButton label="■" onPress={onStop} color="#f44336" size={80} disabled={disabled} />
        <PadButton label="▶" onPress={onRight} color="#2196F3" disabled={disabled} />
      </View>

      {/* Row 3: Down */}
      <View style={styles.row}>
        <View style={styles.spacer} />
        <PadButton
          label="▼"
          onPress={onBackward}
          color="#FF9800"
          disabled={disabled}
        />
        <View style={styles.spacer} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 6,
  },
  spacer: {
    width: 80,
    height: 80,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  buttonLabel: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
    userSelect: 'none',
  },
  disabledLabel: {
    color: '#999',
  },
});
