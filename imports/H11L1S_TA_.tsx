import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["AN"],
  pin2: ["CAT"],
  pin3: ["NC"],
  pin4: ["VO"],
  pin5: ["GND"],
  pin6: ["VCC"]
} as const

export const H11L1S_TA_ = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      symbol={
        <symbol>
          <schematicpath points={[{"x":7.62,"y":-5.08},{"x":3.556,"y":-5.08},{"x":3.556,"y":0},{"x":7.62,"y":0}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicrect schX={0} schY={0} width={15.24} height={15.24} strokeWidth={0.254} color="#880000" />
          <schematicpath points={[{"x":4.826,"y":-3.556},{"x":2.286,"y":-3.556},{"x":3.556,"y":-1.778},{"x":4.826,"y":-3.556}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":4.826,"y":-1.778},{"x":2.286,"y":-1.778}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":0,"y":-4.064},{"x":0,"y":-1.016},{"x":-3.81,"y":-1.016}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":0,"y":-4.064},{"x":-3.81,"y":-4.064}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath svgPath="M -3.556 -4.064 A 1.524 1.524 0 1 0 -3.556 -1.016" strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":-7.62,"y":-5.08},{"x":-1.27,"y":-5.08},{"x":-1.27,"y":-4.064}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":-1.27,"y":-1.016},{"x":-1.27,"y":0},{"x":-7.62,"y":0}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":-5.08,"y":-2.54},{"x":-6.35,"y":-2.54},{"x":-6.35,"y":5.08},{"x":-7.62,"y":5.08}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.508,"y":-3.556},{"x":-1.778,"y":-3.556},{"x":-3.048,"y":-1.524},{"x":-3.302,"y":-1.524}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":-3.302,"y":-1.524},{"x":-3.048,"y":-1.524},{"x":-2.032,"y":-1.524}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.762,"y":-3.556},{"x":-2.032,"y":-1.524}]} strokeWidth={0.254} strokeColor="#880000" />
          <port name="pin1" pinNumber={1} aliases={["AN"]} direction="right" schX={12.7} schY={-5.08} schStemLength={5.08} />
          <port name="pin2" pinNumber={2} aliases={["CAT"]} direction="right" schX={12.7} schY={0} schStemLength={5.08} />
          <port name="pin3" pinNumber={3} aliases={["NC"]} direction="right" schX={12.7} schY={5.08} schStemLength={5.08} />
          <port name="pin4" pinNumber={4} aliases={["VO"]} direction="left" schX={-12.7} schY={5.08} schStemLength={5.08} />
          <port name="pin5" pinNumber={5} aliases={["GND"]} direction="left" schX={-12.7} schY={0} schStemLength={5.08} />
          <port name="pin6" pinNumber={6} aliases={["VCC"]} direction="left" schX={-12.7} schY={-5.08} schStemLength={5.08} />
          <schematicpath points={[{"x":2.286,"y":-4.826},{"x":0.508,"y":-4.318},{"x":2.286,"y":-2.032},{"x":0.508,"y":-1.524},{"x":1.016,"y":-2.032}]} strokeWidth={0.254} strokeColor="#880000" />
          <schematicpath points={[{"x":0.508,"y":-1.524},{"x":1.27,"y":-1.27}]} strokeWidth={0.254} strokeColor="#880000" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C78589"
  ]
}}
      manufacturerPartNumber="H11L1S_TA_"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="-2.54mm" pcbY="-4.379976mm" width="1.4224mm" height="2.5999948mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="0mm" pcbY="-4.379976mm" width="1.4224mm" height="2.5999948mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="2.54mm" pcbY="-4.379976mm" width="1.4224mm" height="2.5999948mm" shape="rect" />
<smtpad portHints={["pin6"]} pcbX="-2.54mm" pcbY="4.379976mm" width="1.4224mm" height="2.5999948mm" shape="rect" />
<smtpad portHints={["pin5"]} pcbX="0mm" pcbY="4.379976mm" width="1.4224mm" height="2.5999948mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="2.54mm" pcbY="4.379976mm" width="1.4224mm" height="2.5999948mm" shape="rect" />
<silkscreenpath route={[{"x":-3.646195400000124,"y":-2.8514040000000023},{"x":-3.646195400000124,"y":2.8514040000000023},{"x":3.6461954000000105,"y":2.8514040000000023},{"x":3.6461954000000105,"y":-2.8514040000000023},{"x":-3.646195400000124,"y":-2.8514040000000023}]} />
<silkscreenpath route={[{"x":-2.721102000000087,"y":-2.158999999999878},{"x":-2.727913359176455,"y":-2.210737409477929},{"x":-2.7478832538342886,"y":-2.2589490000000296},{"x":-2.7796507686545056,"y":-2.3003492313455354},{"x":-2.8210510000000113,"y":-2.3321167461657524},{"x":-2.869262590522112,"y":-2.3520866408233587},{"x":-2.921000000000049,"y":-2.3588979999999538},{"x":-2.972737409477986,"y":-2.3520866408233587},{"x":-3.020949000000087,"y":-2.3321167461657524},{"x":-3.0623492313455927,"y":-2.3003492313455354},{"x":-3.0941167461658097,"y":-2.2589490000000296},{"x":-3.1140866408235297,"y":-2.210737409477929},{"x":-3.120898000000011,"y":-2.158999999999878},{"x":-3.1140866408235297,"y":-2.1072625905221685},{"x":-3.0941167461658097,"y":-2.059050999999954},{"x":-3.0623492313455927,"y":-2.0176507686544483},{"x":-3.020949000000087,"y":-1.985883253834345},{"x":-2.972737409477986,"y":-1.9659133591765112},{"x":-2.921000000000049,"y":-1.9591020000000299},{"x":-2.869262590522112,"y":-1.9659133591765112},{"x":-2.8210510000000113,"y":-1.985883253834345},{"x":-2.7796507686545056,"y":-2.0176507686544483},{"x":-2.7478832538342886,"y":-2.059050999999954},{"x":-2.727913359176455,"y":-2.1072625905221685},{"x":-2.721102000000087,"y":-2.158999999999878}]} />
<silkscreenpath route={[{"x":-3.6598860000000286,"y":-4.317999999999984},{"x":-3.6650010105124693,"y":-4.356852362136465},{"x":-3.6799974625363348,"y":-4.393057000000113},{"x":-3.7038533726489504,"y":-4.424146627351092},{"x":-3.73494299999993,"y":-4.448002537463708},{"x":-3.7711476378634643,"y":-4.4629989894875735},{"x":-3.810000000000059,"y":-4.4681139999999},{"x":-3.8488523621365403,"y":-4.4629989894875735},{"x":-3.8850569999999607,"y":-4.448002537463708},{"x":-3.916146627351168,"y":-4.424146627351092},{"x":-3.9400025374637835,"y":-4.393057000000113},{"x":-3.9549989894874216,"y":-4.356852362136465},{"x":-3.960113999999976,"y":-4.317999999999984},{"x":-3.9549989894874216,"y":-4.279147637863389},{"x":-3.9400025374637835,"y":-4.242942999999855},{"x":-3.916146627351168,"y":-4.211853372648875},{"x":-3.8850569999999607,"y":-4.187997462536259},{"x":-3.8488523621365403,"y":-4.173001010512394},{"x":-3.810000000000059,"y":-4.167885999999953},{"x":-3.7711476378634643,"y":-4.173001010512394},{"x":-3.73494299999993,"y":-4.187997462536259},{"x":-3.7038533726489504,"y":-4.211853372648875},{"x":-3.6799974625363348,"y":-4.242942999999855},{"x":-3.6650010105124693,"y":-4.279147637863389},{"x":-3.6598860000000286,"y":-4.317999999999984}]} />
<silkscreentext text="{NAME}" pcbX="-0.1524mm" pcbY="6.6896mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-4.212400000000002,"y":5.939600000000041},{"x":3.907600000000002,"y":5.939600000000041},{"x":3.907600000000002,"y":-5.914199999999937},{"x":-4.212400000000002,"y":-5.914199999999937},{"x":-4.212400000000002,"y":5.939600000000041}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C78589.obj?uuid=649f7476429f4a0ebd63191266afb308",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C78589.step?uuid=649f7476429f4a0ebd63191266afb308",
        pcbRotationOffset: 90,
        modelOriginPosition: { x: 0, y: 0.000012700000070253736, z: -0.106348 },
      }}
      {...props}
    />
  )
}