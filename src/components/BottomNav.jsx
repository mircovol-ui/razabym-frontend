import { NavLink } from "react-router-dom";

export default function BottomNav() {
  return (
    <nav className="rz-bottomnav">
      <NavLink to="/home" className="rz-bottomnav__link">Home</NavLink>
      <NavLink to="/mappa" className="rz-bottomnav__link">Mappa</NavLink>
      <NavLink to="/bazar" className="rz-bottomnav__link">Bazar</NavLink>
      <NavLink to="/inbox" className="rz-bottomnav__link">Inbox</NavLink>
      <NavLink to="/radar" className="rz-bottomnav__link">Radar</NavLink>
    </nav>
  );
}
