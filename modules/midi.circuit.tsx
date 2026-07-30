/**
 * CONNECTOR MODULE — MIDI IN  (HW-C-01, HW-C-10, HW-C-11)
 *
 * Opto-isolated MIDI 1.0 current-loop receiver on a 3.5 mm TRS Type-A jack.
 * The H11L1 is a Schmitt-trigger opto specified from 3.0 V, so the whole
 * receiver runs from the 3.3 V the main module supplies on VOLT — no level
 * shifting, and the output is already clean 31.25 kbaud UART for the ESP32
 * (SW-S-04).
 *
 * Module ID: R3 = 1 kOhm to GND. Against the main board's 10 kOhm top leg
 * that reads 3.3 * 1/11 = 0.30 V on the ID pin.
 *
 * Isolation note: MIDI IN must NOT bond the cable shield to receiver ground,
 * so the jack sleeve (DIN pin 2) is deliberately left unconnected.
 */

import { ZX_MX1_25_4PWT } from "../imports/ZX_MX1_25_4PWT"
import { H11L1S_TA_ } from "../imports/H11L1S_TA_"
import { PJ_320A_4P_DIP } from "../imports/PJ_320A_4P_DIP"
import { A_1N4148W } from "../imports/A_1N4148W"

/**
 * PJ-320A contact order, read from the imported footprint: the barrel/nose is
 * at -X, and the plug's sleeve touches the contact nearest the nose while the
 * tip reaches the deepest one. pin4 (opposite row, past the tip contact) is
 * the normally-closed tip switch.
 *   pin3 = SLEEVE   pin2 = RING   pin1 = TIP   pin4 = TIP switch
 * Confirm against the PJ-320A drawing before releasing fabrication data.
 */
const JACK = { TIP: "pin1", RING: "pin2", SLEEVE: "pin3", SW: "pin4" } as const

export default () => (
  <board
    width="36mm"
    height="24mm"
    layers={2}
    title="Streamer Module — MIDI IN"
    autorouter="auto-local"
  >
    <schematicsection name="IFACE" displayName="Main-module interface" />
    <schematicsection name="MIDI" displayName="MIDI current-loop receiver" />

    {/* ---- 4-pin interface to the main module (VOLT/DATA/GND/ID) ---- */}
    <ZX_MX1_25_4PWT
      name="J1"
      symbol={undefined}
      schSectionName="IFACE"
      schX={-16}
      schY={0}
      pcbX={-14.5}
      pcbY={0}
      pcbRotation={-90}
    />
    <capacitor
      name="C1"
      capacitance="100nF"
      footprint="0402"
      schSectionName="IFACE"
      schX={-12}
      schY={-4}
      schRotation={-90}
      pcbX={-10.5}
      pcbY={8}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />
    {/* Analog module ID: 1k -> 0.30 V = MIDI */}
    <resistor
      name="R3"
      resistance="1k"
      footprint="0402"
      schSectionName="IFACE"
      schX={-12}
      schY={3}
      pcbX={-10.5}
      pcbY={-8.5}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />

    {/* ---- MIDI receiver ---- */}
    <PJ_320A_4P_DIP
      name="J2"
      symbol={undefined}
      schSectionName="MIDI"
      schX={10}
      schY={0}
      pcbX={9.5}
      pcbY={0}
      pcbRotation={180}
    />
    <H11L1S_TA_
      name="U1"
      symbol={undefined}
      schSectionName="MIDI"
      schX={2}
      schY={0}
      pcbX={-4}
      pcbY={0}
    />
    {/* MIDI spec current-loop limiting resistor */}
    <resistor
      name="R1"
      resistance="220"
      footprint="0402"
      schSectionName="MIDI"
      schX={6}
      schY={2}
      pcbX={1.5}
      pcbY={-6}
      supplierPartNumbers={{ jlcpcb: ["C25091"] }}
    />
    {/* open-collector output pull-up */}
    <resistor
      name="R2"
      resistance="1k"
      footprint="0402"
      schSectionName="MIDI"
      schX={-2}
      schY={3}
      schRotation={-90}
      pcbX={1.5}
      pcbY={6}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />
    {/* reverse-polarity protection across the opto LED */}
    <A_1N4148W
      name="D1"
      schSectionName="MIDI"
      schX={6}
      schY={-3}
      pcbX={0}
      pcbY={-9}
    />

    {/* ================= NETS ================= */}
    <trace from="J1.pin1" to="net.V3_3" />
    <trace from="J1.pin2" to="net.MOD_DATA" />
    <trace from="J1.pin3" to="net.GND" />
    <trace from="J1.pin4" to="net.MOD_ID" />
    <trace from="J1.pin5" to="net.GND" />
    <trace from="J1.pin6" to="net.GND" />
    <trace from="C1.pin1" to="net.V3_3" />
    <trace from="C1.pin2" to="net.GND" />
    <trace from="R3.pin1" to="net.MOD_ID" />
    <trace from="R3.pin2" to="net.GND" />

    {/* Current loop: RING (DIN pin 4, source) -> 220R -> LED -> TIP (DIN pin 5) */}
    <trace from={`J2.${JACK.RING}`} to="R1.pin1" />
    <trace from="R1.pin2" to="U1.AN" />
    <trace from={`J2.${JACK.TIP}`} to="U1.CAT" />
    <trace from="D1.anode" to="U1.CAT" />
    <trace from="D1.cathode" to="U1.AN" />

    {/* Detector side */}
    <trace from="U1.VCC" to="net.V3_3" />
    <trace from="U1.GND" to="net.GND" />
    <trace from="R2.pin1" to="net.V3_3" />
    <trace from="R2.pin2" to="net.MOD_DATA" />
    <trace from="U1.VO" to="net.MOD_DATA" />

    {/* Bottom ground pour. The MIDI loop (jack + opto LED side, lower half of
        the board) is only logic-level isolated, so the pour under it is
        harmless at 31.25 kbaud; relieve it there if a production spin needs
        higher common-mode rejection. */}
    <copperpour connectsTo="net.GND" layer="bottom" clearance="0.25mm" />
    <silkscreentext text="MIDI IN" pcbX={-6} pcbY={9.5} fontSize={1.4} />
    <silkscreentext text="ID 1k / 0.30V" pcbX={-6} pcbY={7.5} fontSize={0.9} />
  </board>
)
