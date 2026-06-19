import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useBLE from '@/components/ble/use-ble-hook';
import ScanButton from '@/components/connection/scan-button';
import DeviceList from '@/components/connection/device-list';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function ConnectionScreen() {
  const {
    isScanning,
    scannedDevices,
    connectedDevice,
    connectionStatus,
    lastError,
    startScan,
    stopScan,
    connectToDevice,
    disconnectDevice,
    clearDevices,
    clearError,
  } = useBLE();

  const isConnected = connectionStatus === 'connected';
  const isConnecting = connectionStatus === 'connecting';
  const isBusy = isConnected || isConnecting;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <ThemedText type="title" style={styles.title}>
          Connection
        </ThemedText>

        {/* Connected device info */}
        {isConnected && connectedDevice ? (
          <ThemedView style={styles.connectedCard}>
            <ThemedText style={styles.connectedLabel}>Connected to:</ThemedText>
            <ThemedText style={styles.connectedName}>
              {connectedDevice.name ?? connectedDevice.localName ?? connectedDevice.id}
            </ThemedText>
            <Pressable
              onPress={disconnectDevice}
              style={({ pressed }) => [
                styles.disconnectBtn,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <ThemedText style={styles.disconnectBtnLabel}>Disconnect</ThemedText>
            </Pressable>
          </ThemedView>
        ) : (
          <>
            {/* Scan controls */}
            <View style={styles.scanRow}>
              <ScanButton
                isScanning={isScanning}
                onStart={startScan}
                onStop={stopScan}
                disabled={isBusy}
              />
              {scannedDevices.length > 0 && !isScanning ? (
                <Pressable
                  onPress={clearDevices}
                  style={({ pressed }) => [
                    styles.clearBtn,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <ThemedText style={styles.clearBtnLabel}>Clear</ThemedText>
                </Pressable>
              ) : null}
            </View>

            {/* Connecting indicator */}
            {isConnecting ? (
              <ThemedView style={styles.connectingCard}>
                <ThemedText style={styles.connectingText}>Connecting...</ThemedText>
              </ThemedView>
            ) : null}

            {/* Error */}
            {lastError ? (
              <ThemedView style={styles.errorCard}>
                <ThemedText style={styles.errorText}>{lastError}</ThemedText>
                <Pressable onPress={clearError} style={styles.errorDismiss}>
                  <ThemedText style={styles.errorDismissText}>✕</ThemedText>
                </Pressable>
              </ThemedView>
            ) : null}

            {/* Device list */}
            <DeviceList
              devices={scannedDevices}
              onConnect={connectToDevice}
              disabled={isBusy}
            />
          </>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingTop: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 12,
  },
  scanRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearBtn: {
    backgroundColor: '#555',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginVertical: 8,
  },
  clearBtnLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  connectedCard: {
    alignItems: 'center',
    padding: 24,
    marginHorizontal: 16,
    backgroundColor: '#1b5e20',
    borderRadius: 12,
    gap: 8,
  },
  connectedLabel: {
    color: '#fff',
    fontSize: 14,
  },
  connectedName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  disconnectBtn: {
    backgroundColor: '#b71c1c',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 8,
  },
  disconnectBtnLabel: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  connectingCard: {
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#e65100',
    borderRadius: 8,
  },
  connectingText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#b71c1c',
    marginHorizontal: 16,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  errorText: {
    flex: 1,
    color: '#fff',
    fontSize: 13,
  },
  errorDismiss: {
    paddingLeft: 12,
  },
  errorDismissText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
