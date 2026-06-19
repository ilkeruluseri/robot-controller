# Robot Controller — App Plan

## Overview

A **React Native (Expo SDK 54)** mobile app that connects to an **ESP32** via **Bluetooth Low Energy (BLE)** and sends simple commands to make a robot move. The app replaces the need for a physical remote control — the phone becomes the controller.

---

## 1. BLE Communication Strategy

### Library: `react-native-ble-plx` (v3.5.1)

Expo SDK 54 does **not** ship a first-party BLE module. The community-standard library is `react-native-ble-plx`, which has an Expo config plugin so it works with managed workflow (after a prebuild).

**Why react-native-ble-plx over alternatives (react-native-ble-manager, etc.):**
- Mature, well-maintained, 3.4k stars.
- Works with Expo via config plugin — no need to eject.
- First-class TypeScript support.
- Simple API for scanning, connecting, discovering services, and writing characteristics.

### Expo Config Plugin

Added to `app.json`:
```json
{
  "expo": {
    "plugins": [
      "react-native-ble-plx"
    ]
  }
}
```

This auto-configures:
- Android: Bluetooth LE permissions in `AndroidManifest.xml`
- iOS: `NSBluetoothAlwaysUsageDescription` in `Info.plist`

### BLE Workflow (ESP32 as BLE Peripheral)

```
[Phone]  ---scan/advertise--->  [ESP32 (peripheral)]
[Phone]  ---connect----------->  [ESP32]
[Phone]  ---discover services--> [ESP32]
[Phone]  ---write char (cmd)-->  [ESP32]
[Phone]  ---disconnect-------->  [ESP32]
```

### ESP32 Expectations

The ESP32 must:
1. **Advertise** as a BLE peripheral with a known name (configurable, e.g. `"Robot-ESP32"`).
2. Expose a **service** with a well-known UUID (e.g. `4fafc201-1fb5-459e-8fcc-c5c9c331914b`).
3. Expose a **characteristic** for receiving commands (e.g. `beb5483e-36e1-4688-b7f5-ea07361b26a8`) with **write** (and optionally write-with-response) property.
4. Parse incoming command strings/bytes and actuate motors accordingly.

---

## 2. App Architecture

```
┌──────────────────────────────────────────┐
│              App Root                      │
│  (expo-router Stack Layout)               │
│                                           │
│  ┌────────────────────────────────────┐   │
│  │  (tabs) Tab Navigator               │   │
│  │  ├── index  → ControlScreen         │   │
│  │  └── explore → ConnectionScreen     │   │
│  └────────────────────────────────────┘   │
│                                           │
│  ┌────────────────────────────────────┐   │
│  │  BLEProvider (React Context)        │   │
│  │  - manager: BleManager              │   │
│  │  - scannedDevices: Device[]         │   │
│  │  - connectedDevice: Device | null   │   │
│  │  - connectionState: enum            │   │
│  │  - sendCommand(cmd): Promise<void>  │   │
│  └────────────────────────────────────┘   │
└──────────────────────────────────────────┘
```

### Key Decisions

**Single context provider (`BLEProvider`)** wraps the entire app, providing BLE state and actions to all screens via a custom hook `useBLE()`. This avoids prop drilling and keeps the BLE manager lifecycle tied to the app lifecycle.

**Two tabs (expanded from the default template):**
- **Tab 1: Control** — The primary screen. Shows connection status, a d-pad / joystick, and command buttons (forward, back, left, right, stop).
- **Tab 2: Connection** — BLE scanning, device list, connect/disconnect controls, and status logs.

---

## 3. Screen Structure & Navigation

### Route: `app/(tabs)/index.tsx` → **ControlScreen**

| UI Element | Description |
|---|---|
| Connection status bar | Shows connected device name or "Not Connected" banner |
| D‑pad / directional pad | 4 direction buttons (↑ ↓ ← →) + center stop button |
| Speed slider (optional) | Adjusts movement speed/power (future enhancement) |
| Emergency stop (E‑stop) | Large, prominent button, sends immediate stop command |
| Disconnect button | Returns to scanning mode |

### Route: `app/(tabs)/explore.tsx` → **ConnectionScreen**

| UI Element | Description |
|---|---|
| BLE state indicator | Bluetooth on/off status on the device |
| "Scan" / "Stop Scan" button | Toggle BLE scanning |
| Device list | `FlatList` of discovered BLE peripherals, showing name, RSSI, and a "Connect" button |
| Connection status | "Connecting...", "Connected", "Disconnected" with visual feedback |
| Auto-reconnect toggle (future) | Option to auto-reconnect to last-known device |

### Route: `app/modal.tsx` → **SettingsModal** (future)

Could be used for:
- Customizing command mappings
- Saving favorite devices
- About / version info

---

## 4. Data Flow: Sending Commands

```
User taps "Forward"
       │
       ▼
ControlScreen.onForwardPress()
       │
       ▼
sendCommand('F')     // or Uint8Array, e.g. [0x01]
       │
       ▼
BLEProvider.writeToCharacteristic(
  serviceUUID,
  characteristicUUID,
  encodedCommand
)
       │
       ▼
react-native-ble-plx → GATT Write → ESP32
       │
       ▼
ESP32 parses command → drives motors
```

### Command Protocol (Simple String-based)

| Command | Character | Hex | Action |
|---|---|---|---|
| Forward | `'F'` | `0x46` | Move forward |
| Backward | `'B'` | `0x42` | Move backward |
| Left | `'L'` | `0x4C` | Turn left |
| Right | `'R'` | `0x52` | Turn right |
| Stop | `'S'` | `0x53` | Stop all motors |

**Why single characters?** Minimal BLE payload, easy to debug, trivial to parse on ESP32 side. The ESP32 firmware only needs a simple `switch (cmd)`.

**Alternative (future):** Use a structured byte protocol (e.g. `[direction, speed, flags]`) for richer control.

---

## 5. Component Tree (New Components to Build)

```
components/
├── ble/
│   ├── ble-provider.tsx      ← React Context + Provider
│   └── use-ble.ts            ← Custom hook exposing context
├── control/
│   ├── d-pad.tsx             ← Directional pad (4 buttons + center)
│   ├── command-button.tsx    ← Reusable action button (size, label, color)
│   └── connection-banner.tsx ← Status banner at top of control screen
├── connection/
│   ├── device-list.tsx       ← FlatList of scanned BLE devices
│   ├── device-row.tsx        ← Single device row (name, RSSI, connect button)
│   └── scan-button.tsx       ← Start/stop scan toggle button
└── ui/                        ← (existing, augmented as needed)
```

### Custom Hook: `useBLE()`

```typescript
interface BLEContextValue {
  // State
  isScanning: boolean;
  scannedDevices: Device[];
  connectedDevice: Device | null;
  connectionStatus: 'idle' | 'scanning' | 'connecting' | 'connected' | 'disconnected' | 'error';

  // Actions
  startScan(): Promise<void>;
  stopScan(): void;
  connectToDevice(device: Device): Promise<void>;
  disconnectDevice(): Promise<void>;
  sendCommand(command: string): Promise<void>;
  clearDevices(): void;
}
```

---

## 6. Platform Considerations

| Concern | Solution |
|---|---|
| **Android BLE permissions** | Config plugin adds `<uses-permission android:name="android.permission.BLUETOOTH_SCAN"/>`, `<uses-permission android:name="android.permission.BLUETOOTH_CONNECT"/>`, and location permission for older API levels. |
| **iOS BLE permissions** | Config plugin adds `NSBluetoothAlwaysUsageDescription`. No runtime permission prompt needed for BLE central mode on iOS 13+. |
| **Expo Go limitation** | Custom native modules do not work in Expo Go. Users must run a **development build** (`npx expo run:ios` / `npx expo run:android`). |
| **Background BLE** | Not needed for v1. App only sends commands while foregrounded. Config plugin supports `isBackgroundEnabled` for future use. |
| **New Architecture** | Project has `"newArchEnabled": true`. `react-native-ble-plx` 3.5.1 supports the new architecture (Fabric + TurboModules). |

---

## 7. Implementation Order

| Step | Task | Files |
|---|---|---|
| 1 | Install `react-native-ble-plx` | `npm install`, update `app.json` plugins |
| 2 | Create `BLEProvider` context + `useBLE` hook | `components/ble/ble-provider.tsx`, `components/ble/use-ble.ts` |
| 3 | Create `ConnectionScreen` (scan, list, connect) | `app/(tabs)/explore.tsx` (rewrite), `components/connection/*` |
| 4 | Create `ControlScreen` (d-pad, command buttons, status) | `app/(tabs)/index.tsx` (rewrite), `components/control/*` |
| 5 | Wire `app/_layout.tsx` with `BLEProvider` | Wrap Stack with provider |
| 6 | Update tab layout naming/icon | `app/(tabs)/_layout.tsx` |
| 7 | Test on device with ESP32 | Build dev client, flash ESP32 firmware |
| 8 | Polish (error states, loading indicators, haptics) | Throughout |

---

## 8. Future Enhancements (Not for v1)

- **Custom command mapping**: Let users define their own command codes.
- **Telemetry / sensor data**: Read back characteristic for battery voltage, motor current, encoder ticks.
- **OTA firmware update**: Initiate ESP32 OTA from the app.
---

## 9. Questions / Open Decisions for Review

1. **Command format**: Single char vs structured byte packet? (Proposed: single char for simplicity)
Below is the current commands the ESP32 accepts.
2. **ESP32 BLE service UUIDs**: Should we define fixed UUIDs in this plan, or leave them configurable?
Just leave the variable on top of the file, I'll change it.
3. **D‑pad vs joystick**: Which control paradigm do you prefer for v1?
D-pad is fine.
4. **Tab structure**: Keep the two-tab layout (Control + Connection), or prefer a single screen with a modal drawer?
Current layout is okay.
5. **Speed control**: Include a speed slider from the start, or keep it binary (full speed only)?
Binary for now.
6. **Project naming**: Do we want to rename the "Explore" tab to "Connection" / "Settings" in the UI?
Yes.

ESP32 current commands:
1. Live Parameter Tuning
Format: [Command Byte] [High Byte] [Low Byte]

A0 [XX] [YY] -> Sets the bypassTurnMs (Turning time)

A1 [XX] [YY] -> Sets the bypassOffsetMs (How far it drives sideways)

A2 [XX] [YY] -> Sets the bypassPassMs (How far it drives forward to clear the object)

2. Live Turn Testing (No state machine required, just pure testing)
Format: [Command Byte] [High Byte] [Low Byte]

B0 [XX] [YY] -> Test Turn Left for [XX YY] milliseconds.

B1 [XX] [YY] -> Test Turn Right for [XX YY] milliseconds.

Hex Conversion Cheat Sheet:

100 ms = 00 64

120 ms = 00 78

150 ms = 00 96

200 ms = 00 C8

800 ms = 03 20

1500 ms = 05 DC

Example: To test a right turn for 150ms, send the hex string: B1 00 96. To set the permanent bypass turn time to 150ms, send: A0 00 96.


Standard Movement Commands (1 Byte)
Just type these two characters into LightBlue and hit send:

46 (F - Forward)

42 (B - Backward)

4C (L - Left)

52 (R - Right)

53 (S - Stop)

50 (P - Path Mode)

41 (A - Auto Wander Mode)


