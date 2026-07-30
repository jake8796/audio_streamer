# Software Requirements — ESP32 Wireless Data Streamer

Derived from [SYSTEM_REQUIREMENTS.md](SYSTEM_REQUIREMENTS.md),
[Sketch_up_of_design.jpg](Sketch_up_of_design.jpg), and
[HARDWARE_REQUIREMENTS.md](HARDWARE_REQUIREMENTS.md).

Requirement IDs: `SW-S-xx` (streaming), `SW-M-xx` (module detection & inputs),
`SW-O-xx` (OTA/update), `SW-P-xx` (power management), `SW-U-xx` (user
interaction), `SW-Q-xx` (platform/quality).

---

## 1. Platform

| ID | Requirement | Trace |
|----|-------------|-------|
| SW-Q-01 | Firmware MUST target ESP-IDF (not Arduino core) to get supported access to the A2DP source stack, I2S-ADC, and OTA partitions. | SYS: A2DP, OTA |
| SW-Q-02 | The flash partition table MUST include two OTA app slots plus otadata, sized so the full app (BT Classic + WiFi stacks) fits each slot on 4 MB flash. | SYS: OTA |
| SW-Q-03 | Firmware MUST report a semantic version, queryable over the configuration interface (SW-U-04). | SYS: OTA |

## 2. Streaming

| ID | Requirement | Trace |
|----|-------------|-------|
| SW-S-01 | The device MUST implement a Bluetooth **A2DP source** role and stream audio to a paired sink (speaker/headphones) using SBC encoding at 44.1 kHz. | SYS: A2DP, single input over BT |
| SW-S-02 | For audio modules (1/4" guitar, 3.5 mm aux), the firmware MUST continuously sample the DATA pin ADC (I2S-ADC DMA mode, ≥ 22.05 kHz mono, upsampled/duplicated as needed for the A2DP 44.1 kHz stereo stream). | SYS: line-in |
| SW-S-03 | The audio pipeline MUST apply DC-offset removal (the hardware biases the signal to mid-rail) and basic gain scaling before encoding. | HW-C-21/31 |
| SW-S-04 | For the MIDI module, the firmware MUST parse MIDI 1.0 on the DATA pin as UART RX at 31.25 kbaud and stream events as **BLE-MIDI** (MIDI over Bluetooth LE, per the MIDI-BLE spec) to a paired host. | SYS: MIDI input |
| SW-S-05 | The device MUST alternatively support streaming over WiFi: raw/PCM (or MIDI event) stream to a companion receiver over TCP/UDP on the local network, selectable via the configuration interface. | SYS: WiFi or BT streaming |
| SW-S-06 | Only one input module and one transport (BT or WiFi) MUST be active at a time. | SYS: single input |
| SW-S-07 | End-to-end added latency (input to RF transmit) SHOULD be ≤ 100 ms for audio and ≤ 20 ms for MIDI. | — |
| SW-S-08 | On sink disconnect, the firmware MUST attempt automatic reconnection to the last paired sink with backoff, without rebooting. | — |

## 3. Module Detection

| ID | Requirement | Trace |
|----|-------------|-------|
| SW-M-01 | Firmware MUST sample the analog ID pin at boot and periodically (≥ 1 Hz) to detect hot-plug/removal of connector modules. Because ID is an analog level, polling is required — there is no edge interrupt to rely on. | SYS: detect connected module |
| SW-M-02 | Firmware MUST classify the ID reading into voltage bands per the hardware ID table and MUST reconfigure the DATA pin (ADC vs UART) for the matched module. Classification MUST use the eFuse-calibrated ADC (`esp_adc_cal`) and MUST accept ±100 mV around each nominal code. | SYS: detect connected module |
| SW-M-03 | A reading at the rail (no module), near 0 V (shorted module), or in a gap between assigned bands MUST stop the active stream cleanly, tri-state DATA, and indicate "no input" via LED. | — |
| SW-M-04 | Module detection MUST require ≥ 50 ms of stable, consistent readings (multi-sample median) before acting, to ride out both mechanical connect chatter and ADC noise. | — |
| SW-M-05 | Firmware SHOULD log the raw ID millivolts alongside the classified module type, so a mis-stuffed or out-of-tolerance R_ID is diagnosable in the field without instrumentation. | — |

## 4. Over-the-Air Update

| ID | Requirement | Trace |
|----|-------------|-------|
| SW-O-01 | The device MUST support OTA firmware updates over WiFi (HTTPS pull from an update URL, or push via the configuration interface). | SYS: OTA |
| SW-O-02 | OTA images MUST be signed and verified before boot (ESP-IDF app image signing / Secure Boot signature check). | SYS: OTA |
| SW-O-03 | The bootloader MUST support automatic rollback: a new image that fails its self-test/health-check mark reverts to the previous slot. | SYS: OTA |
| SW-O-04 | OTA MUST be refused (or deferred) while actively streaming, and MUST be refused when battery is below a safe threshold (e.g. 20%) unless USB power is present. | SYS: OTA, ≥3 h play time |

## 5. Power Management

| ID | Requirement | Trace |
|----|-------------|-------|
| SW-P-01 | Firmware MUST monitor battery voltage (HW-P-06) and expose charge state via LED and the configuration interface. | SYS: rechargeable |
| SW-P-02 | On critically low battery, firmware MUST stop streaming, notify (LED pattern), and enter deep sleep to protect the cell. | SYS: ≥3 h play time |
| SW-P-03 | Firmware power budget MUST allow ≥ 3 h continuous A2DP streaming on the specified battery: use modem-sleep where the stack allows, keep CPU at the lowest frequency that sustains the encode pipeline, and gate unused peripherals. | SYS: ≥3 h play time |
| SW-P-04 | With no module connected and no user activity for a configurable timeout (default 10 min), the device MUST enter deep sleep; wake on button press or module insertion. | SYS: ≥3 h play time |

## 6. User Interaction & Configuration

| ID | Requirement | Trace |
|----|-------------|-------|
| SW-U-01 | A long-press of the user button MUST enter Bluetooth pairing/discovery mode; LED MUST indicate pairing, connected, streaming, low battery, and OTA-in-progress states with distinct patterns. | — |
| SW-U-02 | The device MUST persist pairing bonds, WiFi credentials, transport selection, and gain settings in NVS across power cycles and firmware updates. | — |
| SW-U-03 | WiFi provisioning MUST be possible without a serial cable (BLE provisioning or temporary SoftAP + captive portal). | SYS: OTA, WiFi streaming |
| SW-U-04 | The device MUST expose a minimal configuration interface (BLE GATT service or HTTP endpoint when on WiFi) for: firmware version, battery %, detected module type, transport selection, input gain, and OTA trigger. | SYS: OTA, detect module |

## 7. Quality & Constraints

| ID | Requirement | Trace |
|----|-------------|-------|
| SW-Q-10 | Audio capture, encoding, and RF tasks MUST be pinned/prioritized (dual-core: radio stack on core 0, audio pipeline on core 1) such that no audible dropouts occur under normal RF conditions. | SYS: A2DP |
| SW-Q-11 | The firmware MUST recover from stack/driver errors by subsystem restart without user intervention where possible; watchdog MUST reboot on hard hangs. | — |
| SW-Q-12 | Logs MUST be available over the USB-UART bridge for development; release builds MUST reduce logging to warnings/errors. | — |
| SW-Q-13 | All firmware features MUST run on the exact BOM in the hardware requirements — no software requirement may assume hardware beyond HW-M/HW-P/HW-I/HW-C (cost cap). | SYS: < $25 |

## 8. Open questions

1. **WiFi streaming receiver**: SW-S-05 implies a companion app or receiver
   defining the network protocol — is that in scope for this product, or is
   WiFi effectively OTA/config-only with BT as the sole streaming transport?
2. **MIDI transport choice**: BLE-MIDI (SW-S-04) is the standard way to stream
   MIDI wirelessly, but the system requirement says "MUST support A2DP" —
   confirm A2DP applies only to audio-type modules.
3. **Latency target**: 100 ms audio latency is fine for casual listening but
   too high for live guitar monitoring; if live monitoring is a use case,
   consider a low-latency codec/transport, which affects both docs.
