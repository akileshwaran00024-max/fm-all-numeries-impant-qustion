interface ParamSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
  formatValue?: (val: number) => string;
}

export function ParamSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  formatValue,
}: ParamSliderProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const display = formatValue ? formatValue(value) : Number.isInteger(step) ? value.toFixed(0) : value.toFixed(step < 0.01 ? 3 : 2);

  return (
    <div className="space-y-2 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-snug"
        >
          {label}
        </label>
        <span className="font-mono text-sm font-semibold tabular-nums text-sky-700 dark:text-sky-300 shrink-0">
          {display}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="eng-slider w-full cursor-pointer"
        style={{
          background: `linear-gradient(to right, #0284c7 0%, #0284c7 ${pct}%, rgba(148,163,184,0.35) ${pct}%, rgba(148,163,184,0.35) 100%)`,
        }}
      />
      <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
        <span>
          {min}
          {unit ? ` ${unit}` : ''}
        </span>
        <span>
          {max}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
    </div>
  );
}
