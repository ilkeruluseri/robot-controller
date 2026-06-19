import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BleManager, Device } from 'react-native-ble-plx';
import { Platform, PermissionsAndroid } from 'react-native';

import { SERVICE_UUID, CHARACTERISTIC_UUID } from '@/constants/ble';
import type { BLEContextValue, ConnectionStatus } from '@/components/ble/use-ble';

export const BLEContext = createContext<BLEContextValue | null>(null);

export function BLEProvider({ children }: { children: React.ReactNode }) {
  const managerRef = useRef<BleManager>(new BleManager());

  const [isScanning, setIsScanning] = useState(false);
  const [scannedDevices, setScannedDevices] = useState<Device[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<Device | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('idle');
  const [lastError, setLastError] = useState<string | null>(null);

  // Track discovered device IDs to avoid duplicates
  const deviceIdsRef = useRef(new Set<string>());

  // --- Android permission request ---
  const requestPermissions = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;

    try {
      const apiLevel = Platform.Version;
      if (typeof apiLevel === 'number' && apiLevel >= 31) {
        // Android 12+ needs BLUETOOTH_SCAN and BLUETOOTH_CONNECT
        const result = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        ]);
        const granted =
          result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] === 'granted' &&
          result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === 'granted';
        return granted;
      } else {
        // Older Android needs location permission for BLE scanning
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return result === 'granted';
      }
    } catch {
      return false;
    }
  }, []);

  // --- Scan for BLE devices ---
  const startScan = useCallback(async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      setLastError('Bluetooth permission denied');
      return;
    }

    if (isScanning) return;

    setScannedDevices([]);
    deviceIdsRef.current.clear();
    setIsScanning(true);
    setConnectionStatus('scanning');
    setLastError(null);

    managerRef.current.startDeviceScan(
      null,               // scan all services
      null,               // allow duplicates
      (error, device) => {
        if (error) {
          setLastError(error.message);
          setIsScanning(false);
          setConnectionStatus('idle');
          return;
        }

        if (device && !deviceIdsRef.current.has(device.id)) {
          deviceIdsRef.current.add(device.id);
          setScannedDevices(prev => [...prev, device]);
        }
      }
    );
  }, [isScanning, requestPermissions]);

  // --- Stop scanning ---
  const stopScan = useCallback(() => {
    managerRef.current.stopDeviceScan();
    setIsScanning(false);
    if (connectionStatus === 'scanning') {
      setConnectionStatus('idle');
    }
  }, [connectionStatus]);

  // --- Connect to a device ---
  const connectToDevice = useCallback(async (device: Device) => {
    stopScan();
    setConnectionStatus('connecting');
    setLastError(null);

    try {
      const connected = await managerRef.current.connectToDevice(device.id, {
        requestMTU: 128,
      });
      await connected.discoverAllServicesAndCharacteristics();

      setConnectedDevice(connected);
      setConnectionStatus('connected');
    } catch (err: any) {
      setLastError(err.message ?? 'Failed to connect');
      setConnectionStatus('error');
    }
  }, [stopScan]);

  // --- Disconnect ---
  const disconnectDevice = useCallback(async () => {
    if (!connectedDevice) return;

    try {
      await managerRef.current.cancelDeviceConnection(connectedDevice.id);
    } catch {
      // ignore disconnect errors
    }
    setConnectedDevice(null);
    setConnectionStatus('disconnected');
  }, [connectedDevice]);

  // --- Send a command ---
  const sendCommand = useCallback(async (command: string) => {
    const device = connectedDevice;
    if (!device) {
      setLastError('No device connected');
      return;
    }

    try {
      await device.writeCharacteristicWithResponseForService(
        SERVICE_UUID,
        CHARACTERISTIC_UUID,
        command,
      );
    } catch (err: any) {
      setLastError(err.message ?? 'Failed to send command');
    }
  }, [connectedDevice]);

  // --- Clear device list ---
  const clearDevices = useCallback(() => {
    setScannedDevices([]);
    deviceIdsRef.current.clear();
  }, []);

  // --- Clear last error ---
  const clearError = useCallback(() => setLastError(null), []);

  // --- Cleanup on unmount ---
  useEffect(() => {
    const manager = managerRef.current;
    return () => {
      manager.stopDeviceScan();
      manager.destroy();
    };
  }, []);

  // --- Handle device disconnection ---
  useEffect(() => {
    if (!connectedDevice) return;

    const subscription = connectedDevice.onDisconnected(() => {
      setConnectedDevice(null);
      setConnectionStatus('disconnected');
    });

    return () => subscription.remove();
  }, [connectedDevice]);

  const value = useMemo<BLEContextValue>(
    () => ({
      manager: managerRef.current,
      isScanning,
      scannedDevices,
      connectedDevice,
      connectionStatus,
      lastError,
      startScan,
      stopScan,
      connectToDevice,
      disconnectDevice,
      sendCommand,
      clearDevices,
      clearError,
    }),
    [
      isScanning,
      scannedDevices,
      connectedDevice,
      connectionStatus,
      lastError,
      startScan,
      stopScan,
      connectToDevice,
      disconnectDevice,
      sendCommand,
      clearDevices,
      clearError,
    ],
  );

  return <BLEContext.Provider value={value}>{children}</BLEContext.Provider>;
}
