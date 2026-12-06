import { Bell, Menu, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

const Header = ({ onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="dashboard-header">
      <button className="mobile-menu-button" onClick={onMenuClick}>
        <Menu size={22} />
      </button>

      <div className="header-search">
        <Search size={18} />
        <input placeholder="Search workouts, exercises..." />
        <span>⌘ K</span>
      </div>

      <div className="header-actions">
        <Link to="/notifications" className="header-icon-button">
          <Bell size={19} />
        </Link>

        <Link to="/profile" className="header-profile">
          <div className="user-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div>
            <strong>{user?.name || "User"}</strong>
            <span>Member</span>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default Header;