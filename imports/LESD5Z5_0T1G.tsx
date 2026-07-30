import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["C"],
  pin2: ["A"]
} as const

export const LESD5Z5_0T1G = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      symbol={
        <symbol>
          <port name="pin1" pinNumber={1} aliases={["C"]} direction="left" schX={-5.08} schY={0} schStemLength={3.81} />
          <port name="pin2" pinNumber={2} aliases={["A"]} direction="right" schX={5.08} schY={0} schStemLength={3.81} />
          <schematicpath svgPath="M 1.27 1.524 L -1.27 0 L 1.27 -1.778 Z" strokeWidth={0.254} strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath points={[{"x":-1.27,"y":-1.778},{"x":-1.27,"y":1.778}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":-1.27,"y":-1.778},{"x":-1.778,"y":-2.286}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":-1.27,"y":1.778},{"x":-0.762,"y":2.286}]} strokeWidth={0.254} strokeColor="#880000" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C136171"
  ]
}}
      manufacturerPartNumber="LESD5Z5_0T1G"
      footprint="res_p1.3mm_pw0.6mm_ph0.36mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C136171.obj?uuid=1b4f85e18594402ead7ab158b0198846",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C136171.step?uuid=1b4f85e18594402ead7ab158b0198846",
        pcbRotationOffset: 180,
        modelOriginPosition: { x: -0.21323999999999999, y: -0.010918999999999984, z: -0.71 },
      }}
      {...props}
    />
  )
}