import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useBLE from '@/components/ble/use-ble-hook';
import ConnectionBanner from '@/components/control/connection-banner';
import DPad from '@/components/control/d-pad';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CMD, movementCommand } from '@/constants/ble';

export default function ControlScreen() {
  const { connectedDevice, connectionStatus, sendCommand, disconnectDevice, lastError, clearError } =
    useBLE();

  const isConnected = connectionStatus === 'connected';
  const isDisabled = !isConnected;

  const handleCommand = (cmdByte: number) => {
    if (!isConnected) return;
    sendCommand(movementCommand(cmdByte));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <ThemedText type="title" style={styles.title}>
          Robot Control
        </ThemedText>

        {/* Connection Status Banner */}
        <ConnectionBanner
          status={connectionStatus}
          deviceName={connectedDevice?.name ?? connectedDevice?.localName}
        />

        {/* Error display */}
        {lastError ? (
          <ThemedView style={styles.errorBar}>
            <ThemedText style={styles.errorText}>{lastError}</ThemedText>
            <Pressable onPress={clearError} style={styles.errorDismiss}>
              <ThemedText style={styles.errorDismissText}>✕</ThemedText>
            </Pressable>
          </ThemedView>
        ) : null}

        {/* D-Pad */}
        <View style={styles.dpadContainer}>
          <DPad
            onForward={() => handleCommand(CMD.FORWARD)}
            onBackward={() => handleCommand(CMD.BACKWARD)}
            onLeft={() => handleCommand(CMD.LEFT)}
            onRight={() => handleCommand(CMD.RIGHT)}
            onStop={() => handleCommand(CMD.STOP)}
            disabled={isDisabled}
          />
        </View>

        {/* Additional Command Buttons */}
        <View style={styles.commandRow}>
          <Pressable
            onPress={() => handleCommand(CMD.PATH_MODE)}
            disabled={isDisabled}
            style={({ pressed }) => [
              styles.commandBtn,
              { opacity: pressed ? 0.7 : isDisabled ? 0.4 : 1 },
            ]}
          >
            <ThemedText style={styles.commandBtnLabel}>Path Mode</ThemedText>
          </Pressable>
          <Pressable
            onPress={() => handleCommand(CMD.AUTO_WANDER)}
            disabled={isDisabled}
            style={({ pressed }) => [
              styles.commandBtn,
              { opacity: pressed ? 0.7 : isDisabled ? 0.4 : 1 },
            ]}
          >
            <ThemedText style={styles.commandBtnLabel}>Auto Wander</ThemedText>
          </Pressable>
        </View>

        {/* Stop & Disconnect */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => handleCommand(CMD.STOP)}
            disabled={isDisabled}
            style={({ pressed }) => [
              styles.stopBtn,
              { opacity: pressed ? 0.7 : isDisabled ? 0.4 : 1 },
            ]}
          >
            <ThemedText style={styles.stopBtnLabel}>STOP</ThemedText>
          </Pressable>
          {isConnected ? (
            <Pressable
              onPress={disconnectDevice}
              style={({ pressed }) => [
                styles.disconnectBtn,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <ThemedText style={styles.disconnectBtnLabel}>Disconnect</ThemedText>
            </Pressable>
          ) : null}
        </View>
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
  dpadContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  commandRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  commandBtn: {
    backgroundColor: '#7b1fa2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    flex: 1,
    maxWidth: 160,
    alignItems: 'center',
  },
  commandBtnLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  stopBtn: {
    backgroundColor: '#b71c1c',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 12,
    flex: 1,
    maxWidth: 180,
    alignItems: 'center',
  },
  stopBtnLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  disconnectBtn: {
    backgroundColor: '#555',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disconnectBtnLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  errorBar: {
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
