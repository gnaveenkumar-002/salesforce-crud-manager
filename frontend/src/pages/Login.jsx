export default function Login() {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-mark">SF</div>
        <div className="eyebrow">ASSIGNMENT #1</div>
        <h1>Salesforce CRUD Manager</h1>
        <p>Securely connect to Salesforce and manage standard objects through a custom web application.</p>
        <a className="button button-primary login-button" href={`${apiUrl}/auth/login`}>Login with Salesforce <span>→</span></a>
        <div className="login-features"><span>OAuth 2.0</span><span>REST API</span><span>CRUD</span><span>Infinite Scroll</span></div>
      </section>
    </main>
  );
}
