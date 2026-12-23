
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddSession from "./pages/AddSession";
import ProtectedRoute from "./ProtectedRoute";
import Statistics from "./pages/Statistics";
import FocusTimer from "./pages/FocusTimer";
import WeeklyPlanner from "./pages/WeeklyPlanner";
import SmartCoach from "./pages/SmartCoach";
import AppLayout from "./components/AppLayout";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/register" replace />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

       {/* Protected Pages with Shared Sidebar */}
<Route element={<ProtectedRoute />}>
  <Route element={<AppLayout />}>
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/add-session" element={<AddSession />} />
    <Route path="/edit-session/:id" element={<AddSession />} />
    <Route path="/statistics" element={<Statistics />} />
    <Route path="/focus-timer" element={<FocusTimer />} />
    <Route path="/weekly-planner" element={<WeeklyPlanner />} />
    <Route path="/smart-coach" element={<SmartCoach />} />
  </Route>
</Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
