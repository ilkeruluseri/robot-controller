import { StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { ConnectionStatus } from '@/components/ble/use-ble';

interface ConnectionBannerProps {
  status: ConnectionStatus;
  deviceName?: string | null;
}

const STATUS_CONFIG: Record<ConnectionStatus, { label: string; bg: string; textColor: string }> = {
  idle: { label: 'Not Connected', bg: '#555', textColor: '#ccc' },
  scanning: { label: 'Scanning...', bg: '#1a237e', textColor: '#fff' },
  connecting: { label: 'Connecting...', bg: '#e65100', textColor: '#fff' },
  connected: { label: 'Connected ✓', bg: '#1b5e20', textColor: '#fff' },
  disconnected: { label: 'Disconnected', bg: '#b71c1c', textColor: '#fff' },
  error: { label: 'Connection Error', bg: '#b71c1c', textColor: '#fff' },
};

export default function ConnectionBanner({ status, deviceName }: ConnectionBannerProps) {
  const config = STATUS_CONFIG[status];
  const displayName = deviceName ?? '';

  return (
    <ThemedView
      style={[styles.banner, { backgroundColor: config.bg }]}
      lightColor={undefined}
      darkColor={undefined}
    >
      <ThemedText style={[styles.label, { color: config.textColor }]}>
        {config.label}
      </ThemedText>
      {displayName ? (
        <ThemedText style={[styles.deviceName, { color: config.textColor }]}>
          {displayName}
        </ThemedText>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  deviceName: {
    fontSize: 13,
    opacity: 0.9,
  },
});
