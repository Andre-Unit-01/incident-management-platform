function Header({ isConnected }) {
  return (
    <header className="header">
      <div>
        <h1>Incident Management</h1>
        <p>Monitor and manage reported incidents.</p>
      </div>

      <div className="connection-status">
        <span
          className={`connection-indicator ${
            isConnected ? "connected" : "disconnected"
          }`}
        ></span>

        <span>{isConnected ? "Connected" : "Disconnected"}</span>
      </div>
    </header>
  );
}

export default Header;
