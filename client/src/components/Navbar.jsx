import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth(); // read shared login state, no props needed
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <span className="brand">TCE Student Note Book and Topic</span>
        <nav className="nav-links">
          <NavLink to="/warmup">Warm-up</NavLink>
          <NavLink to="/notes">My notes</NavLink>
          {user ? (
            <>
              <span className="hello">Hi, {user.name}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
