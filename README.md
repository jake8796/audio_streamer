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

## Analog simulation — aux input headroom (HW-C-30)

```bash
./simulations/check-aux35-headroom.py    # ngspice via tsci simulate analog
```

Proves the 3.5 mm aux module accepts consumer line level with no clipping. Four
1 kHz transient runs drive **L and R identical and in phase** — the worst case,
because the summer is inverting, so `out = -(L/R3 + R/R4) * R5` and the two
channels add. `simulations/aux35-headroom.tsx` is diffed against
`modules/aux35.circuit.tsx` on every run (same refdes, values and net partition),
so the test bench cannot drift from the real module.

| in/channel | Vout swing | Vout | ideal | gain err | sine resid | margin to sat | |
|---|---|---|---|---|---|---|---|
| 0.9 Vpp *(typ)* | 1.2408 – 2.0589 V | 0.8182 Vpp | 0.8182 | 0.00 % | 0.002 % | 1216 mV | clean |
| 2.0 Vpp *(hot)* | 0.7408 – 2.5589 V | 1.8182 Vpp | 1.8182 | 0.00 % | 0.001 % | 716 mV | clean |
| 3.5 Vpp | 0.0590 – 3.2407 V | 3.1818 Vpp | 3.1818 | 0.00 % | 0.001 % | 34 mV | clean |
| 5.0 Vpp | 0.0304 – 3.2696 V | 3.2392 Vpp | 4.5454 | 28.7 % | 24.0 % | 5 mV | **clipped** |

Clipping is detected two ways: distance from the MCP6001's saturation limits
(V_SS+25 mV / V_DD−25 mV), and the residual of a least-squares pure-sine fit to
the output — flattened peaks cannot be represented by one sinusoid, so the
residual jumps four orders of magnitude the moment limiting starts. The 5 Vpp row
is a deliberate positive control: it *must* clip, which is what makes the other
rows passing a real result rather than a test that always says yes.

Two things worth knowing:

- **Headroom limit is ~3.58 Vpp/channel**, i.e. 1.8× (5.0 dB) over the 2 Vpp
  HW-C-30 requirement. The 3.5 and 5.0 Vpp runs bracket it, matching the
  analytic limit of `(1.65 − 0.025) × 2 / (R5/R3) / 2`.
- **At typical line level the output is 0.82 Vpp**, just under the ~1 Vpp low end
  of the HW-C-21/31 target. Raising R5 from 10 kΩ to 12 kΩ would give 0.98 Vpp
  typical and still leave 1.5× headroom at 2 Vpp — worth considering, since the
  ADC's usable range is what sets the streamer's noise floor. Left alone for now
  because HW-C-30 (the requirement about the *input* range) is what was asked
  for, and it passes with margin.

Simulation notes, for anyone extending this: tscircuit runs every transient with
`UIC` and forces `.ic V(node)=0` on each capacitor node, so the bench starts
fully discharged and the 50 ms bias network needs ~350 ms to settle — recording
therefore starts at 400 ms. `simulations/mcp6001-model.ts` is a hand-written
macromodel because tscircuit's built-in `GENERIC_OPAMP` clamps its output with a
plain diode to each supply and so only limits ~0.7 V *outside* the rails, which
would report a 4 V swing on a 3.3 V rail as clean.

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
- **EN / IO0 controls** (HW-M-07): SW1 is a 2-pin 3.9 x 3 mm SMD tact switch on
  EN — it is only ever pressed while programming, so it does not need a
  6 x 6 mm button. IO0 goes to **J4**, a 2-pin 2.54 mm header (GND on pin 1,
  IO0 on pin 2) instead of an on-board button: the pairing button of SW-U-01 is
  panel-mounted in the enclosure and wired to J4, and during bring-up a jumper
  across J4 holds IO0 low to force the ROM bootloader. Both sit directly below
  U4 so they are next to the Q2/Q3 pair that drives the same two nets; J4's pin
  order puts GND toward SW1 and IO0 toward Q2 so neither net has to route past
  the other's pad.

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
