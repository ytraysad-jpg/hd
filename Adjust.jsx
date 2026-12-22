import { DEFAULTS, PRESETS } from '../lib/image.js';

const SLIDERS = [
  ['terang', 'Terang', 50, 150],
  ['kontras', 'Kontras', 50, 150],
  ['saturasi', 'Saturasi', 0, 200],
  ['hangat', 'Hangat', -50, 50],
];

export default function Adjust({ values, onChange }) {
  return (
    <>
      <div className="row">
        {Object.entries(PRESETS).map(([name, preset]) => (
          <button key={name} onClick={() => onChange({ ...DEFAULTS, ...preset })}>{name}</button>
        ))}
      </div>
      {SLIDERS.map(([key, label, min, max]) => (
        <label className="slider" key={key}>
          <span>{label}</span>
          <input type="range" min={min} max={max} value={values[key]}
            onChange={(e) => onChange({ ...values, [key]: Number(e.target.value) })} />
          <output>{values[key]}</output>
        </label>
      ))}
    </>
  );
}
