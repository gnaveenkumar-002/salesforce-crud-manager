import { objectConfig } from '../config/objectConfig';

export default function ObjectSelector({ value, onChange }) {
  return (
    <div className="selector-wrap">
      <label htmlFor="object-select">Salesforce Object</label>
      <select id="object-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.keys(objectConfig).map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
    </div>
  );
}
