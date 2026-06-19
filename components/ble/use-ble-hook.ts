import { useContext } from 'react';
import { BLEContext } from './ble-provider';

/**
 * Hook to access BLE state and actions from any screen.
 * Must be used within a <BLEProvider>.
 */
export default function useBLE() {
  const context = useContext(BLEContext);
  if (!context) {
    throw new Error('useBLE must be used within a BLEProvider');
  }
  return context;
}
