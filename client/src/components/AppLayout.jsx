
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();
    navigate("/login");
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="dashboard">

      <button
        className="mobile-menu-button"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        ☰
      </button>

      <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <h2>Learnora</h2>
          <p>Plan Smart. Learn Better.</p>
        </div>

        <nav className="sidebar-nav">
          <p className="sidebar-label">WORKSPACE</p>

          <NavLink to="/dashboard" end className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`} onClick={closeSidebar}>
            ◫ Dashboard
          </NavLink>

          <NavLink to="/weekly-planner" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`} onClick={closeSidebar}>
            ▦ Weekly Planner
          </NavLink>

          <NavLink to="/smart-coach" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`} onClick={closeSidebar}>
            ✨ Smart Study Coach
          </NavLink>

          <p className="sidebar-label">PRODUCTIVITY</p>

          <NavLink to="/statistics" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`} onClick={closeSidebar}>
            ◷ Study Statistics
          </NavLink>

          <NavLink to="/focus-timer" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`} onClick={closeSidebar}>
            ◉ Focus Timer
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <p>Stay focused. Keep growing.</p>
          <button className="sidebar-logout" onClick={handleLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={closeSidebar} />
      )}

      <div className="app-layout-content">
        <Outlet />
      </div>

    </div>
  );
}

export default AppLayout;
