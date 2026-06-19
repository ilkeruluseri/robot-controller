import { FlatList, StyleSheet } from 'react-native';
import { Device } from 'react-native-ble-plx';
import { ThemedText } from '@/components/themed-text';
import DeviceRow from './device-row';

interface DeviceListProps {
  devices: Device[];
  onConnect: (device: Device) => void;
  disabled?: boolean;
}

export default function DeviceList({ devices, onConnect, disabled }: DeviceListProps) {
  if (devices.length === 0) {
    return (
      <ThemedText style={styles.empty}>
        No devices found. Tap {'"'}Scan{'"'} to discover BLE devices.
      </ThemedText>
    );
  }

  return (
    <FlatList
      data={devices}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <DeviceRow device={item} onConnect={onConnect} disabled={disabled} />
      )}
      style={styles.list}
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    paddingBottom: 16,
  },
  empty: {
    textAlign: 'center',
    padding: 24,
    fontSize: 15,
    opacity: 0.7,
  },
});
