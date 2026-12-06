import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Dumbbell,
  ScanLine,
  BarChart3,
  UserRound
} from "lucide-react";

const items = [
  { path: "/dashboard", label: "Home", icon: LayoutDashboard },
  { path: "/workouts", label: "Workout", icon: Dumbbell },
  { path: "/scans", label: "Scan", icon: ScanLine },
  { path: "/analytics", label: "Progress", icon: BarChart3 },
  { path: "/profile", label: "Profile", icon: UserRound }
];

const BottomNav = () => {
  return (
    <nav className="bottom-navigation">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/dashboard"}
            className={({ isActive }) => isActive ? "bottom-link active" : "bottom-link"}
          >
            <Icon size={21} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default BottomNav;