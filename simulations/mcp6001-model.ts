/**
 * Behavioural SPICE macromodel for the MCP6001 used by the 3.5 mm aux module.
 *
 * Microchip does not publish a SPICE model for the MCP6001, so this is built
 * from the datasheet numbers that matter for a headroom/clipping test:
 *
 *   A_OL          112 dB  -> 4e5 V/V      (DS20001733, typ. at V_DD = 3.3 V)
 *   GBWP          1 MHz                   -> dominant pole at 1e6/4e5 = 2.5 Hz
 *   R_OUT         ~75 ohm  (open loop)
 *   V_OL / V_OH   within 25 mV of either rail at light load
 *
 * The output stage saturates *hard* at V_SS+25 mV and V_DD-25 mV. That is the
 * whole point of the model: tscircuit's built-in GENERIC_OPAMP clamps with a
 * plain diode to each supply, so it only starts limiting ~0.7 V *outside* the
 * rails and would happily report a 4 V swing on a 3.3 V rail. Anything proving
 * "no clipping" has to clip correctly first.
 *
 * The .subckt pin names match the MCP6001T_I_OT pin labels, so <spicemodel>
 * needs no spicePinMapping.
 */
export const MCP6001_SPICE_MODEL = `
.SUBCKT MCP6001 VDD VSS VIN_POS VIN_NEG VOUT
* CMOS inputs: differential resistance is effectively infinite
RIN VIN_POS VIN_NEG 1G
* open-loop gain, 112 dB
EGAIN NGAIN VSS VIN_POS VIN_NEG 4E5
* dominant pole at 2.5 Hz -> GBWP = 4E5 * 2.5 = 1 MHz
RPOLE NGAIN NPOLE 1K
CPOLE NPOLE VSS 63.7U
* output stage saturating 25 mV from each rail
BSAT NSAT VSS V = MIN(MAX(V(NPOLE,VSS), 0.025), V(VDD,VSS) - 0.025)
ROUT NSAT VOUT 75
.ENDS MCP6001
`.trim()
