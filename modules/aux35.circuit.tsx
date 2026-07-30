/**
 * CONNECTOR MODULE — 3.5 mm AUX LINE IN  (HW-C-01, HW-C-30, HW-C-31)
 *
 * Sums the L and R channels of a consumer line-level source into one mono
 * signal with an inverting summer referenced to mid-rail (1.65 V). With
 * 22k input resistors and a 10k feedback resistor each channel sees a gain of
 * 0.45, so a typical 0.9 Vpp source lands near 0.8 Vpp and a hot 2 Vpp source
 * still fits inside the rails. An RC anti-alias filter follows.
 *
 * Module ID: R7 = 22 kOhm to GND. Against the main board's 10 kOhm top leg
 * that reads 3.3 * 22/32 = 2.27 V on the ID pin.
 */

import { ZX_MX1_25_4PWT } from "../imports/ZX_MX1_25_4PWT"
import { MCP6001T_I_OT } from "../imports/MCP6001T_I_OT"
import { PJ_320A_4P_DIP } from "../imports/PJ_320A_4P_DIP"

/**
 * PJ-320A contact order, read from the imported footprint: the barrel/nose is
 * at -X, so the contact nearest the nose is the sleeve and the deepest is the
 * tip. pin4 (opposite row, past the tip contact) is the tip switch.
 *   pin3 = SLEEVE   pin2 = RING   pin1 = TIP   pin4 = TIP switch
 * Confirm against the PJ-320A drawing before releasing fabrication data.
 */
const JACK = { TIP: "pin1", RING: "pin2", SLEEVE: "pin3", SW: "pin4" } as const

export default () => (
  <board
    width="34mm"
    height="22mm"
    layers={2}
    title="Streamer Module — 3.5mm Aux"
    autorouter="auto-local"
  >
    <schematicsection name="IFACE" displayName="Main-module interface" />
    <schematicsection name="BIAS" displayName="Mid-rail bias" />
    <schematicsection name="SUM" displayName="L+R summing amplifier" />

    {/* ---- 4-pin interface to the main module ---- */}
    <ZX_MX1_25_4PWT
      name="J1"
      symbol={undefined}
      schSectionName="IFACE"
      schX={-18}
      schY={0}
      pcbX={-13.5}
      pcbY={0}
      pcbRotation={-90}
    />
    <capacitor
      name="C1"
      capacitance="100nF"
      footprint="0402"
      schSectionName="IFACE"
      schX={-14}
      schY={-4}
      schRotation={-90}
      pcbX={-9.5}
      pcbY={7.5}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />
    {/* Analog module ID: 22k -> 2.27 V = 3.5 mm aux */}
    <resistor
      name="R7"
      resistance="22k"
      footprint="0402"
      schSectionName="IFACE"
      schX={-14}
      schY={3}
      pcbX={-9.5}
      pcbY={-7.5}
      supplierPartNumbers={{ jlcpcb: ["C25768"] }}
    />

    {/* ---- Mid-rail bias, 1.65 V ---- */}
    <resistor
      name="R1"
      resistance="100k"
      footprint="0402"
      schSectionName="BIAS"
      schX={-8}
      schY={4}
      schRotation={-90}
      pcbX={-5.5}
      pcbY={7.5}
      supplierPartNumbers={{ jlcpcb: ["C25741"] }}
    />
    <resistor
      name="R2"
      resistance="100k"
      footprint="0402"
      schSectionName="BIAS"
      schX={-8}
      schY={0}
      schRotation={-90}
      pcbX={-2.5}
      pcbY={7.5}
      supplierPartNumbers={{ jlcpcb: ["C25741"] }}
    />
    <capacitor
      name="C2"
      capacitance="1uF"
      footprint="0402"
      schSectionName="BIAS"
      schX={-5}
      schY={2}
      schRotation={-90}
      pcbX={0.5}
      pcbY={7.5}
      supplierPartNumbers={{ jlcpcb: ["C52923"] }}
    />

    {/* ---- Summing amplifier ---- */}
    <MCP6001T_I_OT
      name="U1"
      symbol={undefined}
      schSectionName="SUM"
      schX={6}
      schY={0}
      pcbX={-2}
      pcbY={0}
    />
    <capacitor
      name="C3"
      capacitance="1uF"
      footprint="0402"
      schSectionName="SUM"
      schX={-1}
      schY={2}
      pcbX={5}
      pcbY={4}
      supplierPartNumbers={{ jlcpcb: ["C52923"] }}
    />
    <resistor
      name="R3"
      resistance="22k"
      footprint="0402"
      schSectionName="SUM"
      schX={2}
      schY={2}
      pcbX={2}
      pcbY={4}
      supplierPartNumbers={{ jlcpcb: ["C25768"] }}
    />
    <capacitor
      name="C4"
      capacitance="1uF"
      footprint="0402"
      schSectionName="SUM"
      schX={-1}
      schY={-2}
      pcbX={5}
      pcbY={-4}
      supplierPartNumbers={{ jlcpcb: ["C52923"] }}
    />
    <resistor
      name="R4"
      resistance="22k"
      footprint="0402"
      schSectionName="SUM"
      schX={2}
      schY={-2}
      pcbX={2}
      pcbY={-4}
      supplierPartNumbers={{ jlcpcb: ["C25768"] }}
    />
    {/* feedback: gain per channel = 10k / 22k = 0.45 */}
    <resistor
      name="R5"
      resistance="10k"
      footprint="0402"
      schSectionName="SUM"
      schX={6}
      schY={5}
      pcbX={-2}
      pcbY={4}
      supplierPartNumbers={{ jlcpcb: ["C25744"] }}
    />
    {/* anti-alias: fc = 1/(2*pi*1k*10n) = 15.9 kHz */}
    <resistor
      name="R6"
      resistance="1k"
      footprint="0402"
      schSectionName="SUM"
      schX={11}
      schY={0}
      pcbX={-5.5}
      pcbY={-7.5}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />
    <capacitor
      name="C5"
      capacitance="10nF"
      footprint="0402"
      schSectionName="SUM"
      schX={13}
      schY={-3}
      schRotation={-90}
      pcbX={-2.5}
      pcbY={-7.5}
      supplierPartNumbers={{ jlcpcb: ["C15195"] }}
    />

    <PJ_320A_4P_DIP
      name="J2"
      symbol={undefined}
      schSectionName="SUM"
      schX={-6}
      schY={-6}
      pcbX={8.5}
      pcbY={0}
      pcbRotation={180}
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
    <trace from="R7.pin1" to="net.MOD_ID" />
    <trace from="R7.pin2" to="net.GND" />

    <trace from="R1.pin1" to="net.V3_3" />
    <trace from="R1.pin2" to="net.VBIAS" />
    <trace from="R2.pin1" to="net.VBIAS" />
    <trace from="R2.pin2" to="net.GND" />
    <trace from="C2.pin1" to="net.VBIAS" />
    <trace from="C2.pin2" to="net.GND" />

    {/* L and R in through their own AC coupling + summing resistor */}
    <trace from={`J2.${JACK.TIP}`} to="C3.pin1" />
    <trace from="C3.pin2" to="R3.pin1" />
    <trace from="R3.pin2" to="net.SUM_NODE" />
    <trace from={`J2.${JACK.RING}`} to="C4.pin1" />
    <trace from="C4.pin2" to="R4.pin1" />
    <trace from="R4.pin2" to="net.SUM_NODE" />
    <trace from={`J2.${JACK.SLEEVE}`} to="net.GND" />

    <trace from="U1.VDD" to="net.V3_3" />
    <trace from="U1.VSS" to="net.GND" />
    <trace from="U1.VIN_POS" to="net.VBIAS" />
    <trace from="U1.VIN_NEG" to="net.SUM_NODE" />
    <trace from="R5.pin1" to="net.SUM_NODE" />
    <trace from="R5.pin2" to="U1.VOUT" />

    <trace from="R6.pin1" to="U1.VOUT" />
    <trace from="R6.pin2" to="net.MOD_DATA" />
    <trace from="C5.pin1" to="net.MOD_DATA" />
    <trace from="C5.pin2" to="net.GND" />

    <copperpour connectsTo="net.GND" layer="bottom" clearance="0.25mm" />
    <silkscreentext text="AUX 3.5mm" pcbX={-6} pcbY={9.5} fontSize={1.3} />
    <silkscreentext text="ID 22k / 2.27V" pcbX={-6} pcbY={-9.7} fontSize={0.9} />
  </board>
)
