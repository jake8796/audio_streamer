/**
 * ESP32 Wireless Data Streamer — MAIN MODULE
 *
 * Implements requirements/HARDWARE_REQUIREMENTS.md sections 1-3 and 5, and the
 * "MAIN MODULE" half of requirements/Sketch_up_of_design.jpg.
 *
 *   USB-C ──► TP4056 charger ──► LiPo
 *     │                            │
 *     └──► Schottky ──┬── VSYS ◄───┴── load-share PFET
 *                     │
 *                     └──► AP2112K 3V3 ──► ESP32-WROOM-32E + CH340C
 *
 * Board edge interface (right-angle, 4 pins): VOLT / DATA / GND / ID
 * ID is a single analog pin: the module supplies the bottom leg of a divider
 * whose 10k top leg lives on this board, so one ADC reading names the module.
 */

import { ESP32_WROOM_32E_N4 } from "./imports/ESP32_WROOM_32E_N4"
import { TP4056_42_ESOP8 } from "./imports/TP4056_42_ESOP8"
import { AP2112K_3_3TRG1 } from "./imports/AP2112K_3_3TRG1"
import { AO3401A } from "./imports/AO3401A"
import { B5819W_SL } from "./imports/B5819W_SL"
import { CH340C } from "./imports/CH340C"
import { MMBT3904_RANGE_100_300_ as MMBT3904 } from "./imports/MMBT3904_RANGE_100_300_"
import { USBLC6_2SC6 } from "./imports/USBLC6_2SC6"
import { LESD5Z5_0T1G } from "./imports/LESD5Z5_0T1G"
import { ZX_MX1_25_4PWT } from "./imports/ZX_MX1_25_4PWT"
import { TS2306A_240gf_MSM_9 as TS2306A } from "./imports/TS2306A_240gf_MSM_9"

// Board is 66 x 36 mm. The ESP32 module sits on the left with its antenna over
// a copper keepout at the left edge (HW-M-02); the module connector is on the
// right edge (HW-I-01).
const BOARD_W = 66
const BOARD_H = 36

export default () => (
  <board
    width={`${BOARD_W}mm`}
    height={`${BOARD_H}mm`}
    layers={2}
    title="Wireless Streamer — Main Module"
    autorouter="auto-local"
  >
    {/* ------------------------------------------------------------------ */}
    {/* Schematic sections                                                   */}
    {/* ------------------------------------------------------------------ */}
    <schematicsection name="USB" displayName="USB-C Input + ESD" />
    <schematicsection name="CHG" displayName="LiPo Charger (HW-P-01..04)" />
    <schematicsection name="PATH" displayName="Load Share / Power Path" />
    <schematicsection name="REG" displayName="3V3 Regulator (HW-P-05)" />
    <schematicsection name="MCU" displayName="ESP32-WROOM-32E (HW-M-01)" />
    <schematicsection name="UART" displayName="USB-UART + Auto-Program (HW-M-04)" />
    <schematicsection name="MODIO" displayName="Module Interface + analog ID (HW-I-01..07)" />

    {/* ================================================================== */}
    {/* USB-C INPUT — HW-M-03, HW-M-05                                      */}
    {/* ================================================================== */}
    <connector
      name="J1"
      standard="usb_c"
      manufacturerPartNumber="TYPE-C-31-M-12"
      schSectionName="USB"
      schX={-46}
      schY={12}
      pcbX={0.5}
      pcbY={12.5}
      pcbRotation={180}
    />
    {/* 5.1k CC pulldowns so a USB-C source presents Default USB power */}
    <resistor
      name="R1"
      resistance="5.1k"
      footprint="0402"
      schSectionName="USB"
      schX={-41}
      schY={10}
      schRotation={-90}
      pcbX={-3.5}
      pcbY={8.2}
      supplierPartNumbers={{ jlcpcb: ["C25905"] }}
    />
    <resistor
      name="R2"
      resistance="5.1k"
      footprint="0402"
      schSectionName="USB"
      schX={-39}
      schY={10}
      schRotation={-90}
      pcbX={-1.5}
      pcbY={8.2}
      supplierPartNumbers={{ jlcpcb: ["C25905"] }}
    />
    {/* ESD clamp on D+/D- and VBUS */}
    <USBLC6_2SC6
      name="D1"
      symbol={undefined}
      schSectionName="USB"
      schX={-36}
      schY={13}
      pcbX={8}
      pcbY={15}
    />
    <capacitor
      name="C1"
      capacitance="10uF"
      footprint="0805"
      schSectionName="USB"
      schX={-43}
      schY={15}
      schRotation={-90}
      pcbX={2.5}
      pcbY={7.8}
      supplierPartNumbers={{ jlcpcb: ["C15850"] }}
    />

    {/* ================================================================== */}
    {/* LiPo CHARGER — HW-P-01, HW-P-03                                     */}
    {/* R3 = 4.7k -> I_chg ~= 255 mA (<1C for a 500 mAh cell, and leaves    */}
    {/* headroom under the 500 mA a Default-USB-power source must supply)   */}
    {/* ================================================================== */}
    <TP4056_42_ESOP8
      name="U2"
      schSectionName="CHG"
      schX={-24}
      schY={12}
      pcbX={14}
      pcbY={14.2}
    />
    <resistor
      name="R3"
      resistance="4.7k"
      footprint="0402"
      schSectionName="CHG"
      schX={-29}
      schY={8}
      schRotation={-90}
      pcbX={13}
      pcbY={9.5}
      supplierPartNumbers={{ jlcpcb: ["C25900"] }}
    />
    <capacitor
      name="C2"
      capacitance="10uF"
      footprint="0805"
      schSectionName="CHG"
      schX={-31}
      schY={14}
      schRotation={-90}
      pcbX={9}
      pcbY={8.6}
      supplierPartNumbers={{ jlcpcb: ["C15850"] }}
    />
    <capacitor
      name="C3"
      capacitance="10uF"
      footprint="0805"
      schSectionName="CHG"
      schX={-17}
      schY={14}
      schRotation={-90}
      pcbX={16}
      pcbY={9.0}
      supplierPartNumbers={{ jlcpcb: ["C15850"] }}
    />
    {/* Charge-in-progress (red) and charge-complete (green) — HW-M-06 */}
    <resistor
      name="R4"
      resistance="1k"
      footprint="0402"
      schSectionName="CHG"
      schX={-19}
      schY={19}
      pcbX={20.5}
      pcbY={13.5}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />
    <led
      name="LED1"
      color="red"
      footprint="0603"
      schSectionName="CHG"
      schX={-22}
      schY={19}
      pcbX={20.5}
      pcbY={16}
    />
    <resistor
      name="R5"
      resistance="1k"
      footprint="0402"
      schSectionName="CHG"
      schX={-19}
      schY={22}
      pcbX={24}
      pcbY={13.5}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />
    <led
      name="LED2"
      color="green"
      footprint="0603"
      schSectionName="CHG"
      schX={-22}
      schY={22}
      pcbX={24}
      pcbY={16}
    />
    {/* Single-cell LiPo, protected pouch cell (HW-P-01/02/07) */}
    <connector
      name="J2"
      footprint="jst2_p1mm_sh"
      manufacturerPartNumber="SM02B-SRSS-TB"
      pinLabels={{ pin1: "VBAT", pin2: "GND" }}
      schSectionName="CHG"
      schX={-14}
      schY={9}
      pcbX={29}
      pcbY={15.7}
    />

    {/* ================================================================== */}
    {/* POWER PATH / LOAD SHARE — HW-P-04                                   */}
    {/* USB present: VSYS = VBUS - Vf(D2); Q1 gate ~ VBUS so Q1 is off and  */}
    {/* its body diode blocks VSYS from back-feeding the cell.              */}
    {/* USB absent:  R6 pulls the gate to GND, Q1 turns on, VSYS = VBAT.    */}
    {/* ================================================================== */}
    <B5819W_SL
      name="D2"
      schSectionName="PATH"
      schX={-6}
      schY={16}
      pcbX={22}
      pcbY={10.5}
    />
    <AO3401A
      name="Q1"
      symbol={undefined}
      schSectionName="PATH"
      schX={-2}
      schY={12}
      pcbX={29}
      pcbY={10.5}
    />
    <resistor
      name="R6"
      resistance="100k"
      footprint="0402"
      schSectionName="PATH"
      schX={-6}
      schY={9}
      schRotation={-90}
      pcbX={27.5}
      pcbY={8}
      supplierPartNumbers={{ jlcpcb: ["C25741"] }}
    />
    <resistor
      name="R7"
      resistance="1k"
      footprint="0402"
      schSectionName="PATH"
      schX={-6}
      schY={12}
      pcbX={30.5}
      pcbY={8}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />

    {/* ================================================================== */}
    {/* 3V3 REGULATOR — HW-P-05 (AP2112K, 600 mA)                           */}
    {/* ================================================================== */}
    <AP2112K_3_3TRG1
      name="U3"
      schSectionName="REG"
      schX={10}
      schY={14}
      pcbX={24}
      pcbY={8}
    />
    <capacitor
      name="C4"
      capacitance="1uF"
      footprint="0603"
      schSectionName="REG"
      schX={6}
      schY={12}
      schRotation={-90}
      pcbX={19.8}
      pcbY={8}
      supplierPartNumbers={{ jlcpcb: ["C15849"] }}
    />
    <capacitor
      name="C5"
      capacitance="10uF"
      footprint="0805"
      schSectionName="REG"
      schX={14}
      schY={12}
      schRotation={-90}
      pcbX={24}
      pcbY={4.5}
      supplierPartNumbers={{ jlcpcb: ["C15850"] }}
    />
    <capacitor
      name="C6"
      capacitance="100nF"
      footprint="0402"
      schSectionName="REG"
      schX={17}
      schY={12}
      schRotation={-90}
      pcbX={21}
      pcbY={4.5}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />

    {/* ================================================================== */}
    {/* ESP32-WROOM-32E — HW-M-01, HW-M-02                                  */}
    {/* Bluetooth Classic (A2DP) is only on the original ESP32 series.      */}
    {/* DATA / ID0 / ID1 / VBAT_SENSE are all on ADC1 pins: ADC2 is unusable*/}
    {/* while the WiFi driver is running, and only ADC1 supports I2S-ADC    */}
    {/* continuous sampling (SW-S-02).                                      */}
    {/* ================================================================== */}
    <ESP32_WROOM_32E_N4
      name="U1"
      schSectionName="MCU"
      schX={-14}
      schY={-14}
      pcbX={-15.7}
      pcbY={0}
    />
    {/* Antenna keepout: no copper, no parts (HW-M-02) */}
    <keepout
      shape="rect"
      pcbX={-29.2}
      pcbY={0}
      width="7.5mm"
      height="19mm"
    />
    <capacitor
      name="C7"
      capacitance="10uF"
      footprint="0805"
      schSectionName="MCU"
      schX={-24}
      schY={-10}
      schRotation={-90}
      pcbX={-20.5}
      pcbY={-11.5}
      supplierPartNumbers={{ jlcpcb: ["C15850"] }}
    />
    <capacitor
      name="C8"
      capacitance="100nF"
      footprint="0402"
      schSectionName="MCU"
      schX={-27}
      schY={-10}
      schRotation={-90}
      pcbX={-23.7}
      pcbY={-11.8}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />
    {/* EN power-on reset RC + reset button */}
    <resistor
      name="R8"
      resistance="10k"
      footprint="0402"
      schSectionName="MCU"
      schX={-24}
      schY={-16}
      schRotation={-90}
      pcbX={-17.5}
      pcbY={-11.8}
      supplierPartNumbers={{ jlcpcb: ["C25744"] }}
    />
    <capacitor
      name="C9"
      capacitance="1uF"
      footprint="0402"
      schSectionName="MCU"
      schX={-21}
      schY={-19}
      schRotation={-90}
      pcbX={-15}
      pcbY={-11.8}
      supplierPartNumbers={{ jlcpcb: ["C52923"] }}
    />
    {/* 2-pin 3.9 x 3 mm SMD tact switch: EN is only pressed while         */}
    {/* programming, so it does not need a 6 x 6 mm user-facing button. It */}
    {/* sits just below U4 next to J4, because the Q2/Q3 auto-program pair */}
    {/* that drives EN and IO0 flanks the CH340C.                          */}
    <TS2306A
      name="SW1"
      schSectionName="MCU"
      schX={-24}
      schY={-22}
      pcbX={-1}
      pcbY={-7}
    />
    {/* IO0 pull-up + BOOT / pairing button (HW-M-07, SW-U-01)             */}
    {/* The button itself is off-board: J4 brings IO0 + GND out to a 2-pin */}
    {/* header so it can be panel-mounted in the enclosure, and a jumper   */}
    {/* across J4 holds IO0 low to force the ROM bootloader. Pin order is  */}
    {/* GND, IO0 — GND faces SW1 and IO0 faces Q2, so neither net has to   */}
    {/* route past the other's pad.                                        */}
    <resistor
      name="R9"
      resistance="10k"
      footprint="0402"
      schSectionName="MCU"
      schX={-4}
      schY={-16}
      schRotation={-90}
      pcbX={-12.5}
      pcbY={-11.8}
      supplierPartNumbers={{ jlcpcb: ["C25744"] }}
    />
    <pinheader
      name="J4"
      pinCount={2}
      pitch="2.54mm"
      gender="male"
      footprint="pinrow2_p2.54mm"
      showSilkscreenPinLabels
      pinLabels={["GND", "IO0"]}
      schSectionName="MCU"
      schX={-4}
      schY={-22}
      pcbX={5}
      pcbY={-7}
    />
    {/* User status LED — pairing / streaming / low battery (HW-M-06) */}
    <led
      name="LED3"
      color="blue"
      footprint="0603"
      schSectionName="MCU"
      schX={-1}
      schY={-10}
      pcbX={-9.8}
      pcbY={-11.8}
    />
    <resistor
      name="R10"
      resistance="1k"
      footprint="0402"
      schSectionName="MCU"
      schX={2}
      schY={-10}
      pcbX={-7}
      pcbY={-11.8}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />
    {/* Battery telemetry divider — 100k/100k puts 4.2 V at 2.1 V, inside   */}
    {/* ADC1 range with 11 dB attenuation (HW-P-06)                         */}
    <resistor
      name="R11"
      resistance="100k"
      footprint="0402"
      schSectionName="MCU"
      schX={-14}
      schY={-22}
      schRotation={-90}
      pcbX={10}
      pcbY={-10}
      supplierPartNumbers={{ jlcpcb: ["C25741"] }}
    />
    <resistor
      name="R12"
      resistance="100k"
      footprint="0402"
      schSectionName="MCU"
      schX={-14}
      schY={-26}
      schRotation={-90}
      pcbX={10}
      pcbY={-12}
      supplierPartNumbers={{ jlcpcb: ["C25741"] }}
    />
    <capacitor
      name="C10"
      capacitance="100nF"
      footprint="0402"
      schSectionName="MCU"
      schX={-11}
      schY={-24}
      schRotation={-90}
      pcbX={13}
      pcbY={-11}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />

    {/* ================================================================== */}
    {/* USB-UART BRIDGE + AUTO-PROGRAM — HW-M-04                            */}
    {/* CH340C runs from V3_3 with V3 tied to VCC (3.3 V I/O mode).         */}
    {/* Q2/Q3 form the standard cross-coupled DTR#/RTS# reset circuit: when */}
    {/* both lines sit at the same level neither EN nor IO0 is pulled down, */}
    {/* so opening the port does not reset the ESP32.                       */}
    {/* ================================================================== */}
    <CH340C
      name="U4"
      schSectionName="UART"
      schX={-46}
      schY={-14}
      pcbX={2}
      pcbY={0}
    />
    <capacitor
      name="C11"
      capacitance="100nF"
      footprint="0402"
      schSectionName="UART"
      schX={-52}
      schY={-10}
      schRotation={-90}
      pcbX={2}
      pcbY={5}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />
    <capacitor
      name="C12"
      capacitance="100nF"
      footprint="0402"
      schSectionName="UART"
      schX={-55}
      schY={-10}
      schRotation={-90}
      pcbX={-1}
      pcbY={5}
      supplierPartNumbers={{ jlcpcb: ["C1525"] }}
    />
    <MMBT3904
      name="Q2"
      symbol={undefined}
      schSectionName="UART"
      schX={-38.5}
      schY={-19}
      pcbX={10}
      pcbY={2}
    />
    <MMBT3904
      name="Q3"
      symbol={undefined}
      schSectionName="UART"
      schX={-30.5}
      schY={-19}
      pcbX={10}
      pcbY={-2}
    />
    <resistor
      name="R13"
      resistance="10k"
      footprint="0402"
      schSectionName="UART"
      schX={-43}
      schY={-19}
      pcbX={14}
      pcbY={2}
      supplierPartNumbers={{ jlcpcb: ["C25744"] }}
    />
    <resistor
      name="R14"
      resistance="10k"
      footprint="0402"
      schSectionName="UART"
      schX={-34.5}
      schY={-19}
      pcbX={14}
      pcbY={-2}
      supplierPartNumbers={{ jlcpcb: ["C25744"] }}
    />

    {/* ================================================================== */}
    {/* MODULE INTERFACE — HW-I-01..07                                      */}
    {/* VOLT / DATA / GND / ID on a 1.25 mm right-angle SMD header.         */}
    {/*                                                                     */}
    {/* Single-pin analog module ID. R15 is the divider's fixed top leg; the */}
    {/* module supplies the bottom leg (R_ID) to GND, so                     */}
    {/*     V_ID = 3.3 V * R_ID / (10k + R_ID)                              */}
    {/* R16/C14 form the anti-noise RC at the ADC pin (16 kHz), and C14 also */}
    {/* supplies the SAR sampling charge so the divider's ~1-7 kOhm source   */}
    {/* impedance does not skew the reading.                                 */}
    {/*                                                                     */}
    {/*   R_ID      V_ID     code                                            */}
    {/*   open      3.30 V   no module connected                             */}
    {/*   22 kOhm   2.27 V   3.5 mm aux                                      */}
    {/*   10 kOhm   1.65 V   (spare)                                         */}
    {/*   4.7 kOhm  1.06 V   1/4" instrument                                 */}
    {/*   2.2 kOhm  0.60 V   (spare)                                         */}
    {/*   1.0 kOhm  0.30 V   MIDI                                            */}
    {/*   0 V                shorted / faulty module                         */}
    {/* ================================================================== */}
    <ZX_MX1_25_4PWT
      name="J3"
      symbol={undefined}
      schSectionName="MODIO"
      schX={29.0}
      schY={-14}
      pcbX={29.5}
      pcbY={0}
      pcbRotation={90}
    />
    {/* divider top leg — pulls ID to 3V3 when no module is fitted */}
    <resistor
      name="R15"
      resistance="10k"
      footprint="0402"
      schSectionName="MODIO"
      schX={21}
      schY={-11}
      schRotation={-90}
      pcbX={21}
      pcbY={-10}
      supplierPartNumbers={{ jlcpcb: ["C25744"] }}
    />
    {/* RC at the ADC pin: 1k / 10nF = 16 kHz */}
    <resistor
      name="R16"
      resistance="1k"
      footprint="0402"
      schSectionName="MODIO"
      schX={22.5}
      schY={-14}
      pcbX={-12}
      pcbY={-15}
      supplierPartNumbers={{ jlcpcb: ["C11702"] }}
    />
    <capacitor
      name="C14"
      capacitance="10nF"
      footprint="0402"
      schSectionName="MODIO"
      schX={25.5}
      schY={-16}
      schRotation={-90}
      pcbX={-15}
      pcbY={-15}
      supplierPartNumbers={{ jlcpcb: ["C15195"] }}
    />
    {/* Series protection on the hot-pluggable analog/UART pin */}
    <resistor
      name="R17"
      resistance="100"
      footprint="0402"
      schSectionName="MODIO"
      schX={17}
      schY={-14}
      pcbX={18}
      pcbY={0}
      supplierPartNumbers={{ jlcpcb: ["C25076"] }}
    />
    {/* Unidirectional 5 V TVS on every user-accessible module pin */}
    <LESD5Z5_0T1G
      name="D3"
      symbol={undefined}
      schSectionName="MODIO"
      schX={20}
      schY={-18}
      schRotation={-90}
      pcbX={24}
      pcbY={-9}
    />
    <LESD5Z5_0T1G
      name="D4"
      symbol={undefined}
      schSectionName="MODIO"
      schX={25}
      schY={-18}
      schRotation={-90}
      pcbX={24}
      pcbY={-11}
    />
    <capacitor
      name="C13"
      capacitance="1uF"
      footprint="0402"
      schSectionName="MODIO"
      schX={17}
      schY={-18}
      schRotation={-90}
      pcbX={28}
      pcbY={-9}
      supplierPartNumbers={{ jlcpcb: ["C52923"] }}
    />

    {/* ================================================================== */}
    {/* NETS                                                                */}
    {/* ================================================================== */}

    {/* ---- USB-C ---- */}
    <trace from="J1.VBUS1" to="net.VBUS" />
    <trace from="J1.VBUS2" to="net.VBUS" />
    <trace from="J1.GND1" to="net.GND" />
    <trace from="J1.GND2" to="net.GND" />
    <trace from="J1.SHELL1" to="net.GND" />
    <trace from="J1.SHELL2" to="net.GND" />
    <trace from="J1.SHELL3" to="net.GND" />
    <trace from="J1.SHELL4" to="net.GND" />
    <trace from="J1.DP1" to="net.USB_DP" />
    <trace from="J1.DP2" to="net.USB_DP" />
    <trace from="J1.DM1" to="net.USB_DM" />
    <trace from="J1.DM2" to="net.USB_DM" />
    <trace from="J1.CC1" to="R1.pin1" />
    <trace from="R1.pin2" to="net.GND" />
    <trace from="J1.CC2" to="R2.pin1" />
    <trace from="R2.pin2" to="net.GND" />
    <trace from="C1.pin1" to="net.VBUS" />
    <trace from="C1.pin2" to="net.GND" />

    {/* USBLC6-2SC6: pin1/pin6 = I/O1, pin3/pin4 = I/O2 */}
    <trace from="D1.pin1" to="net.USB_DP" />
    <trace from="D1.pin6" to="net.USB_DP" />
    <trace from="D1.pin3" to="net.USB_DM" />
    <trace from="D1.pin4" to="net.USB_DM" />
    <trace from="D1.GND" to="net.GND" />
    <trace from="D1.VBUS" to="net.VBUS" />

    {/* ---- Charger ---- */}
    <trace from="U2.VCC" to="net.VBUS" />
    <trace from="U2.CE" to="net.VBUS" />
    <trace from="U2.TEMP" to="net.GND" />
    <trace from="U2.GND" to="net.GND" />
    <trace from="U2.EP" to="net.GND" />
    <trace from="U2.PROG" to="R3.pin1" />
    <trace from="R3.pin2" to="net.GND" />
    <trace from="U2.BAT" to="net.VBAT" />
    <trace from="C2.pin1" to="net.VBUS" />
    <trace from="C2.pin2" to="net.GND" />
    <trace from="C3.pin1" to="net.VBAT" />
    <trace from="C3.pin2" to="net.GND" />
    {/* open-drain status outputs sink the LEDs from VBUS */}
    <trace from="R4.pin1" to="net.VBUS" />
    <trace from="R4.pin2" to="LED1.pin1" />
    <trace from="LED1.pin2" to="U2.CHRG" />
    <trace from="R5.pin1" to="net.VBUS" />
    <trace from="R5.pin2" to="LED2.pin1" />
    <trace from="LED2.pin2" to="U2.STDBY" />
    <trace from="J2.VBAT" to="net.VBAT" />
    <trace from="J2.GND" to="net.GND" />
    <trace from="J2.pin3" to="net.GND" />
    <trace from="J2.pin4" to="net.GND" />

    {/* ---- Load share ---- */}
    <trace from="D2.anode" to="net.VBUS" />
    <trace from="D2.cathode" to="net.VSYS" />
    <trace from="Q1.S" to="net.VSYS" />
    <trace from="Q1.D" to="net.VBAT" />
    <trace from="Q1.G" to="net.PWR_GATE" />
    <trace from="R6.pin1" to="net.PWR_GATE" />
    <trace from="R6.pin2" to="net.GND" />
    <trace from="R7.pin1" to="net.VBUS" />
    <trace from="R7.pin2" to="net.PWR_GATE" />

    {/* ---- 3V3 regulator ---- */}
    <trace from="U3.VIN" to="net.VSYS" />
    <trace from="U3.EN" to="net.VSYS" />
    <trace from="U3.GND" to="net.GND" />
    <trace from="U3.VOUT" to="net.V3_3" />
    <trace from="C4.pin1" to="net.VSYS" />
    <trace from="C4.pin2" to="net.GND" />
    <trace from="C5.pin1" to="net.V3_3" />
    <trace from="C5.pin2" to="net.GND" />
    <trace from="C6.pin1" to="net.V3_3" />
    <trace from="C6.pin2" to="net.GND" />

    {/* ---- ESP32 power + ground ---- */}
    <trace from="U1.3V3" to="net.V3_3" />
    <trace from="U1.GND1" to="net.GND" />
    <trace from="U1.GND2" to="net.GND" />
    <trace from="U1.GND3" to="net.GND" />
    <trace from="U1.pin39" to="net.GND" />
    <trace from="U1.pin40" to="net.GND" />
    <trace from="U1.pin41" to="net.GND" />
    <trace from="U1.pin42" to="net.GND" />
    <trace from="U1.pin43" to="net.GND" />
    <trace from="U1.pin44" to="net.GND" />
    <trace from="U1.pin45" to="net.GND" />
    <trace from="U1.pin46" to="net.GND" />
    <trace from="U1.pin47" to="net.GND" />
    <trace from="C7.pin1" to="net.V3_3" />
    <trace from="C7.pin2" to="net.GND" />
    <trace from="C8.pin1" to="net.V3_3" />
    <trace from="C8.pin2" to="net.GND" />

    {/* ---- EN / IO0 ---- */}
    <trace from="R8.pin1" to="net.V3_3" />
    <trace from="R8.pin2" to="net.ESP_EN" />
    <trace from="U1.EN" to="net.ESP_EN" />
    <trace from="C9.pin1" to="net.ESP_EN" />
    <trace from="C9.pin2" to="net.GND" />
    <trace from="SW1.pin1" to="net.ESP_EN" />
    <trace from="SW1.pin2" to="net.GND" />
    <trace from="R9.pin1" to="net.V3_3" />
    <trace from="R9.pin2" to="net.ESP_IO0" />
    <trace from="U1.IO0" to="net.ESP_IO0" />
    <trace from="J4.IO0" to="net.ESP_IO0" />
    <trace from="J4.GND" to="net.GND" />

    {/* ---- User LED ---- */}
    <trace from="U1.IO19" to="R10.pin1" />
    <trace from="R10.pin2" to="LED3.pin1" />
    <trace from="LED3.pin2" to="net.GND" />

    {/* ---- Battery sense ---- */}
    <trace from="R11.pin1" to="net.VBAT" />
    <trace from="R11.pin2" to="net.VBAT_SENSE" />
    <trace from="R12.pin1" to="net.VBAT_SENSE" />
    <trace from="R12.pin2" to="net.GND" />
    <trace from="C10.pin1" to="net.VBAT_SENSE" />
    <trace from="C10.pin2" to="net.GND" />
    <trace from="U1.IO34" to="net.VBAT_SENSE" />

    {/* ---- CH340C ---- */}
    <trace from="U4.VCC" to="net.V3_3" />
    <trace from="U4.V3" to="net.V3_3" />
    <trace from="U4.GND" to="net.GND" />
    <trace from="C11.pin1" to="net.V3_3" />
    <trace from="C11.pin2" to="net.GND" />
    <trace from="C12.pin1" to="net.V3_3" />
    <trace from="C12.pin2" to="net.GND" />
    <trace from="U4.UD_POS" to="net.USB_DP" />
    <trace from="U4.UD_NEG" to="net.USB_DM" />
    <trace from="U4.TXD" to="U1.RXD0" />
    <trace from="U4.RXD" to="U1.TXD0" />
    <trace from="U4.DTR" to="net.UART_DTR" />
    <trace from="U4.RTS" to="net.UART_RTS" />

    {/* Auto-program: Q2 drives IO0, Q3 drives EN */}
    <trace from="R13.pin1" to="net.UART_RTS" />
    <trace from="R13.pin2" to="Q2.B" />
    <trace from="Q2.E" to="net.UART_DTR" />
    <trace from="Q2.C" to="net.ESP_IO0" />
    <trace from="R14.pin1" to="net.UART_DTR" />
    <trace from="R14.pin2" to="Q3.B" />
    <trace from="Q3.E" to="net.UART_RTS" />
    <trace from="Q3.C" to="net.ESP_EN" />

    {/* ---- Module interface ---- */}
    <trace from="J3.pin1" to="net.V3_3" />
    <trace from="J3.pin2" to="net.MOD_DATA" />
    <trace from="J3.pin3" to="net.GND" />
    <trace from="J3.pin4" to="net.MOD_ID" />
    <trace from="J3.pin5" to="net.GND" />
    <trace from="J3.pin6" to="net.GND" />
    <trace from="C13.pin1" to="net.V3_3" />
    <trace from="C13.pin2" to="net.GND" />
    {/* DATA -> ADC1_CH7 / UART RX (GPIO35, input-only) */}
    <trace from="R17.pin1" to="net.MOD_DATA" />
    <trace from="R17.pin2" to="U1.IO35" />
    {/* Analog ID divider -> ADC1_CH4 (GPIO32) */}
    <trace from="R15.pin1" to="net.V3_3" />
    <trace from="R15.pin2" to="net.MOD_ID" />
    <trace from="R16.pin1" to="net.MOD_ID" />
    <trace from="R16.pin2" to="net.ID_SENSE" />
    <trace from="C14.pin1" to="net.ID_SENSE" />
    <trace from="C14.pin2" to="net.GND" />
    <trace from="U1.IO32" to="net.ID_SENSE" />
    {/* TVS clamps to GND */}
    <trace from="D3.C" to="net.MOD_DATA" />
    <trace from="D3.A" to="net.GND" />
    <trace from="D4.C" to="net.MOD_ID" />
    <trace from="D4.A" to="net.GND" />

    {/* Bottom-layer ground pour: RF return path for the module antenna and a
        low-impedance ground for the charger/regulator. The antenna keepout
        above excludes copper from the ESP32 antenna area (HW-M-02). */}
    <copperpour connectsTo="net.GND" layer="bottom" clearance="0.25mm" />

    {/* ------------------------------------------------------------------ */}
    <silkscreentext
      text="WIRELESS STREAMER - MAIN"
      pcbX={2}
      pcbY={-16}
      fontSize={1.2}
    />
    <silkscreentext text="V+ DATA GND ID" pcbX={28} pcbY={-8} fontSize={0.9} />
  </board>
)
