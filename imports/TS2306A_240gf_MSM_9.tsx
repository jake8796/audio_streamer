import type { PushButtonProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"]
} as const

export const TS2306A_240gf_MSM_9 = (props: PushButtonProps<typeof pinLabels>) => {
  const { name = "SW1", ...restProps } = props

  return (
    <pushbutton
      name={name}
      pinLabels={pinLabels}
      supplierPartNumbers={{
  "jlcpcb": [
    "C2976675"
  ]
}}
      manufacturerPartNumber="TS2306A_240gf_MSM_9"
      footprint="res_p3.301mm_pw0.65mm_ph1.5mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2976675.obj?uuid=498bf33cbac5465f876f28071d6ee0d9",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2976675.step?uuid=498bf33cbac5465f876f28071d6ee0d9",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.0004953000001250984, y: -0.005012699999956571, z: -0.02 },
      }}
      {...restProps}
    />
  )
}