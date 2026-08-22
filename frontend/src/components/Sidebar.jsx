import { objectNames } from '../config/objectConfig';

export default function Sidebar({ selected, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-title">WORKSPACE</div>
      <button className="sidebar-item active" onClick={() => onSelect(selected)}>▦ <span>Dashboard</span></button>
      <div className="sidebar-title object-title">SALESFORCE OBJECTS</div>
      {objectNames.map((name) => (
        <button key={name} className={`sidebar-item ${selected === name ? 'selected' : ''}`} onClick={() => onSelect(name)}>
          <span className="object-icon">{name[0]}</span><span>{name}</span>
        </button>
      ))}
      <div className="sidebar-footer"><strong>Assignment #1</strong><span>CRUD + OAuth 2.0</span></div>
    </aside>
  );
}
