import type { Device } from 'react-native-ble-plx';
import { BleManager } from 'react-native-ble-plx';

export type ConnectionStatus =
  | 'idle'
  | 'scanning'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

export interface BLEContextValue {
  manager: BleManager;
  isScanning: boolean;
  scannedDevices: Device[];
  connectedDevice: Device | null;
  connectionStatus: ConnectionStatus;
  lastError: string | null;
  startScan: () => Promise<void>;
  stopScan: () => void;
  connectToDevice: (device: Device) => Promise<void>;
  disconnectDevice: () => Promise<void>;
  sendCommand: (command: string) => Promise<void>;
  clearDevices: () => void;
  clearError: () => void;
}
