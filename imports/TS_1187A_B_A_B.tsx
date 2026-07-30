import type { PushButtonProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["A"],
  pin2: ["B"],
  pin3: ["C"],
  pin4: ["D"]
} as const

const footprinterPinLabels = {
  ...pinLabels,
  "pin3": [...pinLabels["pin3"], "pin2"],
  "pin4": [...pinLabels["pin4"], "pin3"],
  "pin2": [...pinLabels["pin2"], "pin4"],
} as const

export const TS_1187A_B_A_B = (props: PushButtonProps<typeof pinLabels>) => {
  const { name = "SW1", ...restProps } = props

  return (
    <pushbutton
      name={name}
      pinLabels={footprinterPinLabels}
      supplierPartNumbers={{
  "jlcpcb": [
    "C318884"
  ]
}}
      manufacturerPartNumber="TS_1187A_B_A_B"
      footprint="dfn4_p3.6998mm_w7mm_pw0.75mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C318884.obj?uuid=91b67c1735f643ffb2e7226c23dd3492",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C318884.step?uuid=91b67c1735f643ffb2e7226c23dd3492",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000012700000070253736, y: 0.0004999999999999449, z: -0.05 },
      }}
      {...restProps}
    />
  )
}