export default function Navbar({ onLogout }) {
  return (
    <header className="navbar">
      <div className="brand"><div className="brand-mark">SF</div><div><strong>Salesforce CRUD Manager</strong><span>External API Console</span></div></div>
      <div className="nav-actions"><span className="connected"><span className="dot" /> Salesforce Connected</span><button className="button button-secondary" onClick={onLogout}>Logout</button></div>
    </header>
  );
}
