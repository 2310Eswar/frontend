export function Slider({ min, max, step, value, onValueChange }: any) {
  return (
    <input type="range" min={min} max={max} step={step}
      value={value[0]} onChange={e => onValueChange([Number(e.target.value), value[1]])}
      className="w-full" />
  )
}
