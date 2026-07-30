import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["B"],
  pin2: ["E"],
  pin3: ["C"]
} as const

export const MMBT3904_RANGE_100_300_ = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      symbol={
        <symbol>
          <port name="pin3" pinNumber={3} aliases={["C"]} direction="up" schX={2.54} schY={5.08} schStemLength={2.54} />
          <port name="pin1" pinNumber={1} aliases={["B"]} direction="left" schX={-2.54} schY={0} schStemLength={2.54} />
          <port name="pin2" pinNumber={2} aliases={["E"]} direction="down" schX={2.54} schY={-5.08} schStemLength={2.54} />
          <schematicpath points={[{"x":2.54,"y":2.54},{"x":0,"y":0.762}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":0,"y":-0.762},{"x":2.54,"y":-2.54}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":0,"y":2.286},{"x":0,"y":-2.286}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":2.54,"y":-2.54},{"x":1.778,"y":-1.27},{"x":1.016,"y":-2.286},{"x":2.54,"y":-2.54}]} strokeWidth={0.254} strokeColor="#880000" isFilled fillColor="#880000" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C20526"
  ]
}}
      manufacturerPartNumber="MMBT3904_RANGE_100_300_"
      footprint="sot23w_p0.9813mm_pw0.6494mm_pin1location(rightside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C20526.obj?uuid=d777607a152f4f3aac9bb0d0c14ed6fd",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C20526.step?uuid=d777607a152f4f3aac9bb0d0c14ed6fd",
        pcbRotationOffset: 180,
        modelOriginPosition: { x: 0.000012700000070253736, y: -0.000012699999956566899, z: 0.050795 },
      }}
      {...props}
    />
  )
}