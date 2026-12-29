import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="navbar">
      <h1>📝 Smart Task Manager</h1>
      <div className="navbar-right">
        <span className="user-email">{user?.email}</span>
        <button className="btn btn-outline" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}
