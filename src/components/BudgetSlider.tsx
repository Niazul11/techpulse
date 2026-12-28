import type { CSSProperties } from 'react';
import { amountAt, stepOf } from '../lib/budget';
import { taka } from '../lib/format';

interface Props {
  value: number;
  range: { min: number; max: number };
  onChange: (amount: number) => void;
  label: string;
}

export default function BudgetSlider({ value, range, onChange, label }: Props) {
  const step = stepOf(value, range);
  return (
    <input
      type="range"
      className="budget"
      min={0}
      max={100}
      value={step}
      aria-label={label}
      aria-valuetext={taka(value)}
      onChange={(e) => onChange(amountAt(Number(e.target.value), range))}
      style={{ '--fill': `${step}%` } as CSSProperties}
    />
  );
}
