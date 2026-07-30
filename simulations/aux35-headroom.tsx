/**
 * SPICE test bench for the 3.5 mm aux module's input conditioning chain.
 *
 * Proves HW-C-30 ("MUST accept consumer line level, ~0.9 Vpp typical, tolerate
 * 2 Vpp, summing L+R to mono") is met with no clipping.
 *
 * The signal path below is a component-for-component copy of the summing amp in
 * modules/aux35.circuit.tsx — same refdes, same values, same nets. It is
 * duplicated rather than imported because that module renders a <board> (a
 * board cannot be nested), and because a test bench has to add things the real
 * module must never contain: the ideal 3V3 supply the main board provides over
 * J1, and two ideal sources standing in for the source device driving the jack.
 * simulations/check-aux35-headroom.py diffs this netlist against the module's
 * own netlist on every run, so the copy cannot silently drift.
 *
 * Parts of the module deliberately left out, none of which touch the signal:
 *   J1/J2   connectors (no electrical behaviour)
 *   R7      module-ID resistor (DC divider leg read by the main board's ADC)
 *
 * WORST CASE. The summer is inverting, so out = -(L/R3 + R/R4) * R5. L and R
 * therefore add, and the largest output for a given per-channel level is mono
 * content — L and R identical and in phase. That is what is driven here, so the
 * result is the true worst case and not a stereo-dependent average.
 *
 * SETTLING. tscircuit runs every transient with UIC and forces .ic V(node)=0 on
 * each capacitor node, so the sim starts fully discharged. The bias network
 * (R1||R2 = 50k into C2 = 1uF) has a 50 ms time constant and the coupling caps
 * (1uF into 22k) 22 ms, so nothing is at its operating point for ~350 ms.
 * Recording therefore starts at 400 ms — 8 full cycles of settled 1 kHz.
 */

import { MCP6001T_I_OT } from "../imports/MCP6001T_I_OT"
import { MCP6001_SPICE_MODEL } from "./mcp6001-model"

export const V_SUPPLY = 3.3
/** Per-channel gain the summer is designed for: R5 / R3. */
export const CHANNEL_GAIN = 10 / 22
/** MCP6001 saturates this far from either rail at light load. */
export const OPAMP_SAT_V = 0.025
export const TEST_FREQ_HZ = 1000
/** Recording starts here, after the bias and coupling caps have settled. */
export const RECORD_START_MS = 400
export const RECORD_CYCLES = 8

export interface Aux35HeadroomProps {
  /** Per-channel input level at the jack, in volts peak-to-peak. */
  inputVpp: number
}

export const Aux35Headroom = ({ inputVpp }: Aux35HeadroomProps) => (
  <board width="34mm" height="22mm" routingDisabled>
    {/* ---- what the main module supplies over J1 ----
           Sources are wired with <trace> to pin1/pin2, not with connections or
           the pos/neg aliases: in tscircuit 0.0.2171 a <voltagesource> only
           exposes pin1/pin2 as port hints, so "VSUP.pos" silently resolves to
           nothing and the source is emitted into SPICE as a floating node. ---- */}
    <voltagesource name="VSUP" voltage={`${V_SUPPLY}V`} />
    {/* ---- source device driving the jack. Ideal (0 ohm), so no series
           impedance attenuates the signal before the summer, and DC-centred at
           0 V like any AC-coupled line output. Omitting `voltage` is deliberate:
           the SPICE writer takes `voltage` as the sine *amplitude* when it is
           present and only falls back to peakToPeakVoltage/2 when it is not, so
           passing voltage="0V" would emit a zero-amplitude sine. ---- */}
    <voltagesource
      name="VL"
      waveShape="sinewave"
      frequency={`${TEST_FREQ_HZ}Hz`}
      peakToPeakVoltage={`${inputVpp}V`}
    />
    <voltagesource
      name="VR"
      waveShape="sinewave"
      frequency={`${TEST_FREQ_HZ}Hz`}
      peakToPeakVoltage={`${inputVpp}V`}
    />
    <trace from="VSUP.pin1" to="net.V3_3" />
    <trace from="VSUP.pin2" to="net.GND" />
    <trace from="VL.pin1" to="net.JACK_TIP" />
    <trace from="VL.pin2" to="net.GND" />
    <trace from="VR.pin1" to="net.JACK_RING" />
    <trace from="VR.pin2" to="net.GND" />

    {/* ================= copy of modules/aux35.circuit.tsx ================= */}
    <capacitor name="C1" capacitance="100nF" footprint="0402" />
    <resistor name="R1" resistance="100k" footprint="0402" />
    <resistor name="R2" resistance="100k" footprint="0402" />
    <capacitor name="C2" capacitance="1uF" footprint="0402" />
    <capacitor name="C3" capacitance="1uF" footprint="0402" />
    <resistor name="R3" resistance="22k" footprint="0402" />
    <capacitor name="C4" capacitance="1uF" footprint="0402" />
    <resistor name="R4" resistance="22k" footprint="0402" />
    <resistor name="R5" resistance="10k" footprint="0402" />
    <resistor name="R6" resistance="1k" footprint="0402" />
    <capacitor name="C5" capacitance="10nF" footprint="0402" />
    <MCP6001T_I_OT name="U1" symbol={undefined}>
      <spicemodel source={MCP6001_SPICE_MODEL} />
    </MCP6001T_I_OT>

    <trace from="C1.pin1" to="net.V3_3" />
    <trace from="C1.pin2" to="net.GND" />

    <trace from="R1.pin1" to="net.V3_3" />
    <trace from="R1.pin2" to="net.VBIAS" />
    <trace from="R2.pin1" to="net.VBIAS" />
    <trace from="R2.pin2" to="net.GND" />
    <trace from="C2.pin1" to="net.VBIAS" />
    <trace from="C2.pin2" to="net.GND" />

    <trace from="net.JACK_TIP" to="C3.pin1" />
    <trace from="C3.pin2" to="R3.pin1" />
    <trace from="R3.pin2" to="net.SUM_NODE" />
    <trace from="net.JACK_RING" to="C4.pin1" />
    <trace from="C4.pin2" to="R4.pin1" />
    <trace from="R4.pin2" to="net.SUM_NODE" />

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
    {/* =================================================================== */}

    {/* Probes select ports, not nets: <voltageprobe connectsTo="net.X" />
        fails to resolve in tscircuit 0.0.2171 ("Could not identify connected
        source for VoltageProbe"). */}
    <voltageprobe name="V_L_IN" connectsTo=".C3 > .pin1" />
    <voltageprobe name="V_R_IN" connectsTo=".C4 > .pin1" />
    <voltageprobe name="V_BIAS" connectsTo=".R1 > .pin2" />
    <voltageprobe name="V_SUM" connectsTo=".U1 > .VIN_NEG" />
    <voltageprobe name="V_OUT" connectsTo=".U1 > .VOUT" />
    <voltageprobe name="V_DATA" connectsTo=".C5 > .pin1" />

    <analogtransientsimulation
      spiceEngine="ngspice"
      startTime={`${RECORD_START_MS}ms`}
      duration={`${RECORD_START_MS + (RECORD_CYCLES * 1000) / TEST_FREQ_HZ}ms`}
      timePerStep="0.002ms"
    />
  </board>
)
