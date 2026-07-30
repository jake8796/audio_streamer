/**
 * CONNECTOR MODULE — 1/4" INSTRUMENT IN  (HW-C-01, HW-C-20, HW-C-21)
 *
 * High-impedance instrument preamp: 1 MΩ input, AC-coupled, biased to mid-rail
 * (1.65 V) and amplified ~16x so a passive pickup (~100 mVpp) lands near
 * 1.6 Vpp for the ESP32's ADC1 input, followed by an RC anti-alias filter.
 *
 * Module ID: R7 = 4.7 kOhm to GND. Against the main board's 10 kOhm top leg
 * that reads 3.3 * 4.7/14.7 = 1.06 V on the ID pin.
 *
 * The 6.35 mm jack is panel-mounted and wired to J2: a guitar cable applies far
 * more leverage than a board-mounted jack should carry. Recommended jack:
 * PJ-611E or equivalent switched stereo 6.35 mm.
 */

import { ZX_MX1_25_4PWT } from "../imports/ZX_MX1_25_4PWT"
import { MCP6001T_I_OT } from "../imports/MCP6001T_I_OT"

export default () => (
  <board
    width="32mm"
    height="22mm"
    layers={2}
    title="Streamer Module — 1/4in Instrument"
    autorouter="auto-local"
  >
    <schematicsection name="IFACE" displayName="Main-module interface" />
    <schematicsection name="BIAS" displayName="Mid-rail bias" />
    <schematicsection name="AMP" displayName="Instrument preamp" />

    {/* ---- 4-pin interface to the main module ---- */}
    <ZX_MX1_25_4PWT
      name="J1"
      symbol={undefined}
      schSectionName="IFACE"
      schX={-18}
      schY={0}
      pcbX={-12.5}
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
      pcbX={-8.5}
      pcbY={7.5}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />
    {/* Analog module ID: 4.7k -> 1.06 V = 1/4" instrument */}
    <resistor
      name="R7"
      resistance="4.7k"
      footprint="0402"
      schSectionName="IFACE"
      schX={-14}
      schY={3}
      pcbX={-8.5}
      pcbY={-7.5}
      supplierPartNumbers={{ jlcpcb: ["C25900"] }}
    />

    {/* ---- Mid-rail bias, 1.65 V ---- */}
    <resistor
      name="R1"
      resistance="100k"
      footprint="0402"
      schSectionName="BIAS"
      schX={-6}
      schY={4}
      schRotation={-90}
      pcbX={-4}
      pcbY={7.5}
      supplierPartNumbers={{ jlcpcb: ["C25741"] }}
    />
    <resistor
      name="R2"
      resistance="100k"
      footprint="0402"
      schSectionName="BIAS"
      schX={-6}
      schY={0}
      schRotation={-90}
      pcbX={-1}
      pcbY={7.5}
      supplierPartNumbers={{ jlcpcb: ["C25741"] }}
    />
    <capacitor
      name="C2"
      capacitance="1uF"
      footprint="0402"
      schSectionName="BIAS"
      schX={-3}
      schY={2}
      schRotation={-90}
      pcbX={2}
      pcbY={7.5}
      supplierPartNumbers={{ jlcpcb: ["C52923"] }}
    />

    {/* ---- Preamp ---- */}
    <MCP6001T_I_OT
      name="U1"
      symbol={undefined}
      schSectionName="AMP"
      schX={6}
      schY={0}
      pcbX={0}
      pcbY={0}
    />
    {/* series protection on the user-accessible jack tip */}
    <resistor
      name="R8"
      resistance="1k"
      footprint="0402"
      schSectionName="AMP"
      schX={0}
      schY={-1}
      pcbX={6}
      pcbY={4}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />
    <capacitor
      name="C3"
      capacitance="100nF"
      footprint="0402"
      schSectionName="AMP"
      schX={2}
      schY={-1}
      pcbX={3.5}
      pcbY={4}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />
    {/* sets the 1 MΩ instrument input impedance */}
    <resistor
      name="R3"
      resistance="1M"
      footprint="0402"
      schSectionName="AMP"
      schX={3}
      schY={-4}
      schRotation={-90}
      pcbX={3.5}
      pcbY={1.5}
      supplierPartNumbers={{ jlcpcb: ["C26083"] }}
    />
    {/* gain = 1 + R4/R5 = 16 */}
    <resistor
      name="R4"
      resistance="150k"
      footprint="0402"
      schSectionName="AMP"
      schX={6}
      schY={4}
      pcbX={0}
      pcbY={-4}
      supplierPartNumbers={{ jlcpcb: ["C25755"] }}
    />
    <resistor
      name="R5"
      resistance="10k"
      footprint="0402"
      schSectionName="AMP"
      schX={2}
      schY={4}
      pcbX={-4}
      pcbY={-4}
      supplierPartNumbers={{ jlcpcb: ["C25744"] }}
    />
    {/* anti-alias: fc = 1/(2*pi*1k*10n) = 15.9 kHz */}
    <resistor
      name="R6"
      resistance="1k"
      footprint="0402"
      schSectionName="AMP"
      schX={11}
      schY={0}
      pcbX={-4}
      pcbY={-7.5}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />
    <capacitor
      name="C5"
      capacitance="10nF"
      footprint="0402"
      schSectionName="AMP"
      schX={13}
      schY={-2}
      schRotation={-90}
      pcbX={-1}
      pcbY={-7.5}
      supplierPartNumbers={{ jlcpcb: ["C15195"] }}
    />

    {/* ---- Panel-mount jack pigtail ---- */}
    <pinheader
      name="J2"
      pinCount={3}
      pitch="2.54mm"
      gender="male"
      footprint="pinrow3_p2.54mm"
      showSilkscreenPinLabels
      pinLabels={["TIP", "RING", "SLEEVE"]}
      schSectionName="AMP"
      schX={16}
      schY={-4}
      pcbX={11}
      pcbY={0}
      pcbRotation={90}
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

    <trace from="J2.TIP" to="R8.pin1" />
    <trace from="J2.RING" to="net.GND" />
    <trace from="J2.SLEEVE" to="net.GND" />
    <trace from="R8.pin2" to="C3.pin1" />
    <trace from="C3.pin2" to="net.AMP_IN" />
    <trace from="R3.pin1" to="net.AMP_IN" />
    <trace from="R3.pin2" to="net.VBIAS" />
    <trace from="U1.VIN_POS" to="net.AMP_IN" />

    <trace from="U1.VDD" to="net.V3_3" />
    <trace from="U1.VSS" to="net.GND" />
    <trace from="R4.pin1" to="U1.VOUT" />
    <trace from="R4.pin2" to="net.AMP_FB" />
    <trace from="R5.pin1" to="net.AMP_FB" />
    <trace from="R5.pin2" to="net.VBIAS" />
    <trace from="U1.VIN_NEG" to="net.AMP_FB" />

    <trace from="R6.pin1" to="U1.VOUT" />
    <trace from="R6.pin2" to="net.MOD_DATA" />
    <trace from="C5.pin1" to="net.MOD_DATA" />
    <trace from="C5.pin2" to="net.GND" />

    <copperpour connectsTo="net.GND" layer="bottom" clearance="0.25mm" />
    <silkscreentext text='1/4" IN' pcbX={-5} pcbY={9.5} fontSize={1.3} />
    <silkscreentext text="ID 4k7 / 1.06V" pcbX={-5} pcbY={-9.7} fontSize={0.9} />
  </board>
)
