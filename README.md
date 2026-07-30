# ESP32 Wireless Streamer — PCB design

tscircuit implementation of the product described in
[requirements/HARDWARE_REQUIREMENTS.md](requirements/HARDWARE_REQUIREMENTS.md)
and [requirements/Sketch_up_of_design.jpg](requirements/Sketch_up_of_design.jpg):
one main module plus three interchangeable input modules that identify
themselves to the main board by the resistor they present on a single analog ID
pin of a 4-pin edge interface.

| Board | File | Size | Parts | Traces / vias |
|---|---|---|---|---|
| Main module | [index.circuit.tsx](index.circuit.tsx) | 66 × 36 mm, 2 layer | 50 | 134 / 100 |
| MIDI module (1k) | [modules/midi.circuit.tsx](modules/midi.circuit.tsx) | 36 × 24 mm, 2 layer | 8 | 16 / 11 |
| 1/4" module (4k7) | [modules/guitar.circuit.tsx](modules/guitar.circuit.tsx) | 32 × 22 mm, 2 layer | 15 | 28 / 17 |
| 3.5 mm aux module (22k) | [modules/aux35.circuit.tsx](modules/aux35.circuit.tsx) | 34 × 22 mm, 2 layer | 15 | 27 / 14 |

Rendered schematics, PCBs and readable netlists for all four boards are in
[exports/](exports/); build output (circuit JSON + PNGs) lands in `dist/`.

## Build and check

```bash
tsci build --pcb-png --schematic-png      # all four *.circuit.tsx
tsci check netlist                        # connectivity
tsci check schematic-placement            # schematic readability
tsci check placement                      # courtyard / board-edge DRC
tsci check shorts                         # gerber-level copper shorts
```

All four boards currently pass with **0 errors, 0 warnings and no shorts**. The
only unrouted pads are deliberate: spare ESP32 GPIOs, CH340C modem pins the
design does not use, USB-C SBU1/SBU2, and the jack tip-switch and
sleeve contacts.

## Main module

```
USB-C ─┬─► TP4056 charger ──────► LiPo (VBAT)
       │                            │
       └─► B5819W ──┬── VSYS ◄──────┴── AO3401A load-share PFET
                    │
                    └─► AP2112K 3V3 ─► ESP32-WROOM-32E + CH340C + module VOLT
```

- **U1 ESP32-WROOM-32E-N4** (C701341). A2DP needs Bluetooth Classic, which only
  the original ESP32 series has — an S3/C3/C6 cannot meet the system
  requirement. Its antenna sits over a copper `<keepout>` at the left board edge
  (HW-M-02); the bottom ground pour is excluded from that area.
- **Power path** (HW-P-04): with USB present, R7/R6 hold the PFET gate near
  VBUS so Q1 is off and its body diode blocks VSYS from back-feeding the cell;
  with USB removed R6 pulls the gate to GND and the battery takes over.
- **Charger**: R3 = 4.7 kΩ sets ≈255 mA. That is deliberately below 1C for a
  500 mAh cell *and* leaves headroom under the 500 mA a Default-USB-Power
  source must supply while the system is also running.
- **Battery telemetry**: 100k/100k divider into GPIO34 (ADC1_CH6).
- **Module interface** J3: VOLT / DATA / GND / ID on a 4-pin 1.25 mm
  right-angle SMD wafer, both user-facing signals clamped by an LESD5Z5 TVS and
  DATA additionally series-limited by R17.
- **GPIO choice matters here.** DATA, ID and VBAT_SENSE are all on **ADC1**
  (GPIO35, 32, 34). ADC2 is unusable while the WiFi driver runs, and only ADC1
  supports the continuous I2S-ADC sampling the audio path needs. GPIO35 is
  input-only, which is fine — the pin only ever reads — and the UART receiver
  can be matrix-routed to it for the MIDI module.
- **Auto-program**: Q2/Q3 are the standard cross-coupled DTR#/RTS# pair. When
  both lines sit at the same level neither transistor conducts, so opening the
  serial port does not reset the ESP32; asserting one at a time drives EN or
  IO0 as esptool expects.

## Module ID — single analog pin

The interface carries **one** ID pin. R15 (10 kΩ to 3.3 V) on the main board is
the fixed top leg of a divider; each module fits one resistor to GND as the
bottom leg, so a single ADC reading names the module:

```
V3_3 ──[R15 10k]──┬──[R16 1k]──┬── GPIO32 (ADC1_CH4)
                  │            │
                  │          [C14 10nF]
                  │            │
              J3 pin4 (ID)    GND
                  │
       ── module ──[R_ID]── GND
```

R16/C14 sit at the ESP32 pin, not at the connector: the RC filters noise picked
up on the exposed ID line, and C14 supplies the SAR's sampling charge so the
divider's ~1–7 kΩ source impedance does not skew the reading.

| R_ID | V_ID | Module | Conditioning |
|---|---|---|---|
| open | 3.30 V | none connected | — |
| 22 kΩ | 2.27 V | 3.5 mm aux | MCP6001 inverting L+R summer, 0.45 per channel, RC anti-alias at 15.9 kHz |
| 10 kΩ | 1.65 V | *spare slot* | — |
| 4.7 kΩ | 1.06 V | 1/4" instrument | MCP6001, 1 MΩ input, gain 16, same anti-alias |
| 2.2 kΩ | 0.60 V | *spare slot* | — |
| 1.0 kΩ | 0.30 V | MIDI | H11L1 opto, 220 Ω current loop, 1 kΩ pull-up → 31.25 kbaud UART |
| 0 Ω | 0.00 V | shorted / faulty | refuse to stream |

Assigned codes are ≥ 760 mV apart and all sit inside the 150–2450 mV window
where a calibrated ESP32 ADC is good to ±50–100 mV, so classification has wide
margin. The two spare slots are deliberately left between used codes: filling
them still leaves ≥ 295 mV of separation. Freeing ID1 also frees **GPIO33** for
a future module.

## Decisions and deviations worth reviewing

1. **CH340C instead of CP2102N** for the USB-UART bridge. HW-M-04 named the
   CP2102N as an example; the CH340C is ~$1.40 cheaper, which matters against
   the $25 cap, and the QFN-20 CP2102N has no DTR pin so it cannot drive the
   auto-program circuit at all.
2. **CH340C standby current.** It runs from the always-on 3.3 V rail. Powering
   it from a USB-only rail would leave the ESP32's TX line driving an unpowered
   input, which phantom-powers the bridge through its ESD clamp — worse. Measure
   the idle draw on the first build; if it hurts standby life, gate the rail
   with a PFET or depopulate the bridge and program through test pads.
3. **Module mating.** Both sides use the same MX1.25 4-pin wafer (C7430470),
   joined by a short 4-way jumper. Swap in a board-to-board pair if the
   mechanical design wants the module to plug in directly — the pinout does not
   change.
4. **The ID divider draws current continuously.** R15 sits on the always-on
   3.3 V rail, so a fitted module leaks 3.3 V / (10 kΩ + R_ID): 300 µA with the
   MIDI module, 103 µA with the aux module. Over a 3 h session that is under
   1 mAh — irrelevant. In deep sleep it is not: 300 µA swamps the ESP32's ~10 µA.
   The one-wire fix is to move R15's top leg from V3_3 to the now-free GPIO33 and
   drive it high only while sampling. The sketched circuit ties it to Vdd, so
   that is what is built — flagging it because SW-P-04 puts the device into deep
   sleep after 10 idle minutes with the module still attached.
5. **The 1/4" jack is panel-mounted** and wired to a 3-pin TIP/RING/SLEEVE
   header. A guitar cable applies more leverage than a board-mounted jack should
   carry.
6. **PJ-320A contact order** was derived from the imported footprint geometry
   (barrel at −X, so the contact nearest the nose is the sleeve and the deepest
   is the tip). It is captured in a `JACK` constant at the top of each module
   file — confirm it against the manufacturer drawing before releasing gerbers.
7. **Board grew to 66 × 36 mm.** The 25.5 × 18 mm ESP32 module plus a USB-C
   receptacle, charger, bridge and edge connector would not fit the first
   attempt at 66 × 32 without courtyard violations. HW-X-01 constrains *height*,
   not area, so this does not affect the slim-package requirement — but the
   ~12 mm stack-up still needs a mechanical review against a real cell.
8. **Two footprints had to be re-imported with `--use-exact-footprint`.** The
   footprinter's converted footprints for the TP4056 and AP2112K put the pad
   *length* along the pitch axis, which made adjacent AP2112K pads physically
   overlap. Anything imported with a footprinter string should be checked the
   same way — `tsci check shorts` catches it.
9. **Routing is autorouted.** Before fabrication, hand-route USB D+/D− as a
   ~90 Ω differential pair, keep the module DATA trace away from the switching
   nodes, and review the 118 vias for anything crossing the antenna region.
10. **Passive supplier parts are pinned explicitly.** The parts engine's
   automatic assignment mapped a 220 Ω resistor to a 5.1 kΩ part number, so
   every resistor and capacitor now carries an explicit `supplierPartNumbers`
   entry. R4 on the guitar module (150 kΩ, C25755) is the only extended part.

## Not covered by these boards

HW-P-02 (cell capacity), HW-P-07 (cell thickness), HW-X-01 (assembled height)
and HW-X-02 (final costed BOM) are cell-selection, enclosure and sourcing
decisions rather than layout decisions. The boards are built to accept them:
JST-SH battery connector, low-profile parts everywhere except the USB-C
receptacle, and an all-basic-part BOM apart from the ICs and the one 150 kΩ.
