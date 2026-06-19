import { Pressable, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';

interface ScanButtonProps {
  isScanning: boolean;
  onStart: () => void;
  onStop: () => void;
  disabled?: boolean;
}

export default function ScanButton({ isScanning, onStart, onStop, disabled }: ScanButtonProps) {
  const handlePress = isScanning ? onStop : onStart;
  const label = isScanning ? 'Stop Scan' : 'Scan for Devices';
  const bgColor = isScanning ? '#b71c1c' : '#0a7ea4';

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bgColor, opacity: pressed ? 0.7 : disabled ? 0.4 : 1 },
      ]}
    >
      <ThemedText style={styles.label}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 8,
  },
  label: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
