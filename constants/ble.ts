/**
 * BLE Configuration
 *
 * Update these UUIDs to match your ESP32's BLE service and characteristic.
 * The command values correspond to what the ESP32 firmware expects.
 */

// --- BLE Service / Characteristic UUIDs (change these to match your ESP32) ---
export const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
export const CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

// --- ESP32 Device Name Filter (set to match your ESP32's BLE name) ---
export const ESP32_DEVICE_NAME = 'Robot-ESP32';

// --- Standard Movement Commands (1 byte each) ---
export const CMD = {
  FORWARD: 0x46,   // 'F'
  BACKWARD: 0x42,  // 'B'
  LEFT: 0x4C,      // 'L'
  RIGHT: 0x52,     // 'R'
  STOP: 0x53,      // 'S'
  PATH_MODE: 0x50, // 'P'
  AUTO_WANDER: 0x41, // 'A'
} as const;

// --- Parameter Tuning Commands (3 bytes: [command, high, low]) ---
export const PARAM_CMD = {
  SET_TURN_MS: 0xA0,       // A0 [high] [low]  — bypassTurnMs
  SET_OFFSET_MS: 0xA1,     // A1 [high] [low]  — bypassOffsetMs
  SET_PASS_MS: 0xA2,       // A2 [high] [low]  — bypassPassMs
  TEST_TURN_LEFT: 0xB0,    // B0 [high] [low]  — test left turn for N ms
  TEST_TURN_RIGHT: 0xB1,   // B1 [high] [low]  — test right turn for N ms
} as const;

/**
 * Convert a byte array to a base64 string for react-native-ble-plx.
 */
export function bytesToBase64(bytes: number[]): string {
  const binary = String.fromCharCode(...bytes);
  return btoa(binary);
}

/**
 * Build a 1-byte movement command.
 */
export function movementCommand(byte: number): string {
  return bytesToBase64([byte]);
}

/**
 * Build a 3-byte parameter command.
 * Duration is a 16-bit unsigned integer split into high/low bytes.
 */
export function parameterCommand(commandByte: number, durationMs: number): string {
  const high = (durationMs >> 8) & 0xff;
  const low = durationMs & 0xff;
  return bytesToBase64([commandByte, high, low]);
}
