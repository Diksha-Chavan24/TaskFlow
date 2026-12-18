export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <main className="auth-card">
        <div className="auth-card-brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M5.5 12.5L9.8 16.8L18.5 7.5"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="brand-text">TaskFlow</span>
        </div>

        <p className="auth-tagline">Organize tasks. Stay focused. Get things done.</p>

        {children}
      </main>
    </div>
  );
}
