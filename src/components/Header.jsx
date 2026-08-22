function Header({ userEmail, onLogout }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="logo">✓</div>

        <div>
          <h2>TaskFlow</h2>
          <p>Plan. Focus. Complete.</p>
        </div>
      </div>

      <div className="greeting">
        <span>Good day, {userEmail.split("@")[0]} 👋</span>
        <small>Let's get things done!</small>
        <button className="logout-button" type="button" onClick={onLogout}>
          Log out
        </button>
      </div>
    </header>
  );
}

export default Header;