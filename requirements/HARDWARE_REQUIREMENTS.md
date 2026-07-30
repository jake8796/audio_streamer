# Hardware Requirements — ESP32 Wireless Data Streamer

Derived from [SYSTEM_REQUIREMENTS.md](SYSTEM_REQUIREMENTS.md) and [Sketch_up_of_design.jpg](Sketch_up_of_design.jpg).

The product is split into two board types:

- **Main Module** — ESP32, LiPo battery + charging, USB-C, and a 4-pin
  right-angle expansion connector.
- **Connector Modules** — interchangeable input boards (MIDI, 1/4" guitar,
  3.5 mm aux) that plug into the main module and identify themselves by the
  resistor they present on a single analog ID pin.

Requirement IDs: `HW-M-xx` (main module), `HW-C-xx` (connector modules),
`HW-I-xx` (inter-module interface), `HW-P-xx` (power), `HW-X-xx` (mechanical/cost).
Each requirement traces to a system requirement (SYS) where applicable.

---

## 1. Main Module

| ID | Requirement | Trace |
|----|-------------|-------|
| HW-M-01 | The main module MUST use an ESP32 SoC with Bluetooth Classic support (e.g. ESP32-WROOM-32E). Note: A2DP requires Bluetooth Classic, which is only available on the original ESP32 series — **not** ESP32-S3/C3/C6. | SYS: A2DP, WiFi/BT streaming |
| HW-M-02 | The ESP32 module's antenna area MUST have a PCB keepout/cutout with no copper or components, per the module datasheet, matching the "cutout for antenna" in the sketch. | SYS: streaming reliability |
| HW-M-03 | The main module MUST provide a USB-C receptacle for battery charging. | SYS: rechargeable |
| HW-M-04 | The USB-C port MUST also expose a programming interface (USB-UART bridge, e.g. CP2102N, plus auto-reset circuit) for initial factory flashing and recovery. | SYS: OTA (recovery path) |
| HW-M-05 | USB-C CC pins MUST have 5.1 kΩ pull-downs so the board draws power from USB-C sources correctly. | SYS: rechargeable |
| HW-M-06 | The main module MUST provide at least one status LED (charge state) and one user-controllable LED (pairing/streaming state). | — |
| HW-M-07 | The main module SHOULD provide a single user button (pairing / power) and MUST expose EN + BOOT for programming. | — |

## 2. Power Subsystem

| ID | Requirement | Trace |
|----|-------------|-------|
| HW-P-01 | The main module MUST include a single-cell LiPo battery with protection (integrated protection PCM or on-board protection IC). | SYS: rechargeable |
| HW-P-02 | Battery capacity MUST be ≥ 500 mAh. Budget: ESP32 A2DP/WiFi streaming averages ~100–150 mA; 500 mAh / 150 mA ≈ 3.3 h, meeting the 3-hour play-time requirement with margin. | SYS: ≥3 h play time |
| HW-P-03 | The main module MUST include a Li-Ion linear charger (e.g. TP4056/MCP73831) charging at ≤ 1C from USB-C 5 V. | SYS: rechargeable |
| HW-P-04 | The charger MUST implement power-path or load-sharing so the device operates while charging without stressing the cell. | SYS: rechargeable |
| HW-P-05 | A 3.3 V regulator (LDO, ≥ 600 mA peak, e.g. for ESP32 TX bursts) MUST supply the ESP32 and connector modules. | — |
| HW-P-06 | Battery voltage MUST be measurable by the ESP32 via a voltage divider on an ADC pin (for low-battery indication/shutdown). | SYS: ≥3 h play time |
| HW-P-07 | The LiPo cell format MUST fit the slim enclosure — pouch cell laid flat beside the PCB as shown in the sketch side view (target cell thickness ≤ 6 mm). | SYS: slim package |

## 3. Inter-Module Interface (Right-Angle Connector)

The 4-pin interface: **VOLT, DATA, GND, ID**.

| ID | Requirement | Trace |
|----|-------------|-------|
| HW-I-01 | The main module MUST provide a right-angle board-to-board/edge connector with exactly 4 signals: VOLT (3.3 V), DATA, GND, ID. | Sketch |
| HW-I-02 | VOLT MUST supply 3.3 V at ≥ 100 mA to the connector module, with local decoupling on both sides. | — |
| HW-I-03 | The DATA pin MUST be routed to an ESP32 GPIO that supports **both** ADC input (analog audio modules) and UART RX (MIDI module), so one physical pin serves all module types. | SYS: MIDI + line-in |
| HW-I-04 | Module identity MUST be carried on a **single analog ID pin**. The main module provides the fixed top leg of a voltage divider (10 kΩ to 3.3 V); each connector module provides the bottom leg (R_ID to GND). The ID pin MUST be read by an ESP32 **ADC1** channel through an RC filter (1 kΩ series, 10 nF to GND at the pin) that both rejects noise on the exposed line and supplies the SAR sampling charge. An open ID pin (no module) reads at the 3.3 V rail; a short reads 0 V. | SYS: detect connected module |
| HW-I-05 | The connector MUST be mechanically polarized (keyed or asymmetric) so modules cannot be inserted reversed. | — |
| HW-I-06 | The connector MUST be a low-profile right-angle type so the mated stack stays within the slim height budget (see HW-X-01). | SYS: slim package |
| HW-I-07 | The DATA and ID lines MUST be ESD-protected (TVS diodes) at the connector, since modules are hot-pluggable by the user. | — |
| HW-I-08 | Adjacent ID codes MUST be separated by ≥ 200 mV so a calibrated ESP32 ADC (±50–100 mV over 150–2450 mV) resolves them unambiguously. Assigned codes MUST fall inside that 150–2450 mV window. | SYS: detect connected module |

## 4. Connector Modules (common)

| ID | Requirement | Trace |
|----|-------------|-------|
| HW-C-01 | Every connector module MUST mate with the HW-I connector and fit exactly one R_ID resistor from the module-ID table below between the ID pin and GND. R_ID MUST be 1 % tolerance. | SYS: detect connected module |
| HW-C-02 | Every module MUST contain the signal-conditioning circuit needed to present its input on DATA within 0–3.3 V, safe for ESP32 GPIO/ADC. | Sketch: "conditioning circuit" |
| HW-C-03 | Modules MUST draw ≤ 100 mA from VOLT. | — |

### Module ID assignments

`V_ID = 3.3 V × R_ID / (10 kΩ + R_ID)`

| R_ID (module) | V_ID | Meaning |
|---------------|------|---------|
| open | 3.30 V (rail) | No module connected |
| 22 kΩ | 2.27 V | 3.5 mm aux line-in |
| 10 kΩ | 1.65 V | *reserved for a future module* |
| 4.7 kΩ | 1.06 V | 1/4" (6.35 mm) guitar/instrument input |
| 2.2 kΩ | 0.60 V | *reserved for a future module* |
| 1.0 kΩ | 0.30 V | MIDI (TRS-A or 5-pin DIN) |
| 0 Ω | 0.00 V | Shorted / faulty module — refuse to stream |

### 4.1 MIDI module

| ID | Requirement | Trace |
|----|-------------|-------|
| HW-C-10 | The MIDI module MUST implement a MIDI 1.0-compliant current-loop input: opto-isolator (e.g. H11L1/6N137-class) with proper series/protection resistors, output driving DATA as 3.3 V logic UART at 31.25 kbaud. | SYS: MIDI input |
| HW-C-11 | The MIDI input connector MUST be a 5-pin DIN or 3.5 mm TRS MIDI (Type A); if TRS, it MUST follow the MIDI TRS-A standard pinout. | SYS: MIDI input |

### 4.2 1/4" guitar module

| ID | Requirement | Trace |
|----|-------------|-------|
| HW-C-20 | The guitar module MUST present ≥ 500 kΩ (target 1 MΩ) input impedance suitable for passive instrument pickups. | SYS: line-in |
| HW-C-21 | The module MUST include a preamp/buffer stage (single rail-to-rail op-amp) with gain sized to map instrument level to ~1 Vpp–2 Vpp, biased to 1.65 V mid-rail, AC-coupled, with anti-alias low-pass filtering before DATA. | Sketch: conditioning circuit |

### 4.3 3.5 mm aux module

| ID | Requirement | Trace |
|----|-------------|-------|
| HW-C-30 | The aux module MUST accept consumer line level (~0.9 Vpp typical, tolerate 2 Vpp) on a 3.5 mm TRS jack, summing L+R to mono. | SYS: line-in |
| HW-C-31 | The module MUST attenuate/buffer, bias to mid-rail, AC-couple, and anti-alias filter the signal before DATA (same output spec as HW-C-21). | Sketch: conditioning circuit |

## 5. Mechanical & Cost

| ID | Requirement | Trace |
|----|-------------|-------|
| HW-X-01 | The assembled main module (PCB + battery + connectors) MUST fit a slim envelope: target ≤ 12 mm total height. All main-board components except USB-C and the expansion connector SHOULD be ≤ 3 mm tall (see sketch side view: ESP, USB-C, LiPo, right-angle connector all low-profile). | SYS: slim package |
| HW-X-02 | Total manufacturing cost (main module BOM + assembly + one connector module, at ~1k volume) MUST be < $25. Guideline budget: ESP32 module ~$3, charger+PMIC ~$1, LiPo ~$3, connectors ~$2, passives/PCB/assembly ~$8, module board ~$4, margin ~$4. | SYS: < $25 |
| HW-X-03 | Both board types MUST use 2-layer or 4-layer standard-fab PCBs with parts orderable from mainstream distributors (JLC/LCSC-class availability). | SYS: < $25 |

## 6. Known design risks (to verify in prototyping)

- **Audio path quality**: analog audio is digitized by the ESP32's internal
  SAR ADC (via I2S-ADC mode). This is the cheapest path but is ~9–10 effective
  bits and noisy. If quality is unacceptable, add a low-cost external audio ADC
  or codec on the main module (~$1–2, still within HW-X-02 budget) — the 5-pin
  interface would then carry analog audio unchanged, so connector modules are
  unaffected.
- **A2DP source + WiFi coexistence**: BT Classic A2DP source streaming and
  simultaneous heavy WiFi use share one radio; OTA updates should occur while
  not streaming (see software requirements).
