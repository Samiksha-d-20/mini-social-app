import { Link, NavLink, useNavigate } from "react-router-dom";
import { Compass, LogOut, PlusSquare, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">g</span> gather
        </Link>
        <nav>
          <NavLink to="/" end>
            <Compass size={18} /> Feed
          </NavLink>
          {user && (
            <NavLink to="/create">
              <PlusSquare size={18} /> Create
            </NavLink>
          )}
          {user && (
            <NavLink to={`/profile/${user._id}`}>
              <UserRound size={18} /> Profile
            </NavLink>
          )}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <span className="nav-username">@{user.username}</span>
              <button
                className="icon-button"
                title="Logout"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}>
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link className="button button-small" to="/login">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
