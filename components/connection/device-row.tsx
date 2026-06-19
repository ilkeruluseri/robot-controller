import { Pressable, StyleSheet } from 'react-native';
import { Device } from 'react-native-ble-plx';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface DeviceRowProps {
  device: Device;
  onConnect: (device: Device) => void;
  disabled?: boolean;
}

export default function DeviceRow({ device, onConnect, disabled }: DeviceRowProps) {
  const deviceName = device.name ?? device.localName ?? 'Unknown Device';
  const rssi = device.rssi ?? -100;

  // Rough signal indicator
  const signalBars = rssi > -50 ? '███' : rssi > -70 ? '██' : rssi > -90 ? '█' : '·';

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.info}>
        <ThemedText style={styles.name} numberOfLines={1}>
          {deviceName}
        </ThemedText>
        <ThemedText style={styles.rssi}>
          RSSI: {rssi} dBm  {signalBars}
        </ThemedText>
      </ThemedView>
      <Pressable
        onPress={() => onConnect(device)}
        disabled={disabled}
        style={({ pressed }) => [
          styles.connectButton,
          { opacity: pressed ? 0.7 : disabled ? 0.4 : 1 },
        ]}
      >
        <ThemedText style={styles.connectText}>Connect</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#444',
  },
  info: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  rssi: {
    fontSize: 12,
    marginTop: 2,
    opacity: 0.6,
  },
  connectButton: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
  },
  connectText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
