
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(Date.now());
  }, 30000);

  return () => clearInterval(timer);
}, []);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const fetchSessions = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/sessions",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load sessions");
      }

      setSessions(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const updateStatus = async (session) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/sessions/${session._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status:
              session.status === "Completed"
                ? "Pending"
                : "Completed"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update session");
      }

      await fetchSessions();
    } catch (error) {
      setError(error.message);
    }
  };

  const deleteSession = async (id) => {
    if (!window.confirm("Are you sure you want to delete this session?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/sessions/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete session");
      }

      await fetchSessions();
    } catch (error) {
      setError(error.message);
    }
  };

  const getReminderStatus = (session) => {
    if (session.status === "Completed") return "Completed";

    const datePart = String(session.studyDate).slice(0, 10);
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute] = session.reminderTime.split(":").map(Number);

    const reminder = new Date(year, month - 1, day, hour, minute);
   const now = new Date(currentTime);

    if (reminder.getTime() < now.getTime()) return "Overdue";
    if (reminder.getTime() - now.getTime() <= 60000) return "Due Now";

    return "Upcoming";
  };

  const todaySessions = sessions.filter(
    (session) => String(session.studyDate).slice(0, 10) === getToday()
  );

  const completedSessions = sessions.filter(
    (session) => session.status === "Completed"
  );

  const completedMinutes = completedSessions.reduce(
    (total, session) => total + Number(session.duration),
    0
  );
  // Today's progress
const todayCompletedSessions = todaySessions.filter(
  (session) => session.status === "Completed"
);

const todayCompletedMinutes = todayCompletedSessions.reduce(
  (total, session) => total + Number(session.duration),
  0
);

const todayProgress =
  todaySessions.length === 0
    ? 0
    : Math.round(
        (todayCompletedSessions.length / todaySessions.length) * 100
      );

  const progress =
    sessions.length === 0
      ? 0
      : Math.round((completedSessions.length / sessions.length) * 100);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="dashboard-loading">Loading Learnora...</div>;
  }

  return (
    <div className="dashboard">

      <header className="dashboard-header">
        <div>
          <h1>Learnora</h1>
          <p>Plan Smart. Learn Better. Achieve More.</p>
        </div>

        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </header>

      <main className="dashboard-main">

        <section className="welcome-section">
          <div>
            <h2>Welcome back, {user.name || "Student"}!</h2>
            <p>Make today count. Keep moving towards your goals.</p>
          </div>
          <button onClick={() => navigate("/add-session")}>
            + Add Study Session
          </button>
        </section>

        {error && <p className="dashboard-error">{error}</p>}

        <section className="stats-grid">

          <div className="stat-card">
            <span>Total Sessions</span>
            <h2>{sessions.length}</h2>
          </div>

          <div className="stat-card">
            <span>Completed Sessions</span>
            <h2>{completedSessions.length}</h2>
          </div>

          <div className="stat-card">
            <span>Study Minutes</span>
            <h2>{completedMinutes}</h2>
          </div>

          <div className="stat-card">
            <span>Overall Progress</span>
            <h2>{progress}%</h2>
          </div>

        </section>

        <section className="progress-section">
  <div className="section-heading">
    <h3>Today's Learning Progress</h3>
    <span>{todayProgress}% completed</span>
  </div>

  <div className="progress-track">
    <div
      className="progress-fill"
      style={{ width: `${todayProgress}%` }}
    ></div>
  </div>

  <div className="daily-progress-details">
    <p>
      <strong>{todayCompletedSessions.length}</strong> of{" "}
      <strong>{todaySessions.length}</strong> sessions completed
    </p>

    <p>
      <strong>{todayCompletedMinutes}</strong> study minutes completed today
    </p>
  </div>
</section>

        <section className="sessions-section">
          <div className="section-heading">
            <h3>Today's Study Schedule</h3>
            <span>{todaySessions.length} sessions</span>
          </div>

          {todaySessions.length === 0 ? (
            <div className="empty-state">
              <h3>No study sessions today</h3>
              <p>Add a session to start planning your day.</p>
            </div>
          ) : (
            todaySessions.map((session) => (
              <div className="session-card" key={session._id}>
                <div className="session-info">
                  <h4>{session.subject}</h4>
                  <p>{session.topic}</p>
                  <p>
                    {session.reminderTime} · {session.duration} minutes
                  </p>
                </div>

                <div className="session-actions">
                  <span className={`status ${getReminderStatus(session)
                    .toLowerCase().replace(" ", "-")}`}>
                    {getReminderStatus(session)}
                  </span>

                  <button
                    className="complete-button"
                    onClick={() => updateStatus(session)}
                  >
                    {session.status === "Completed"
                      ? "Undo"
                      : "Mark Completed"}
                  </button>

                  <button
                    className="edit-button"
                    onClick={() => navigate(`/edit-session/${session._id}`)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => deleteSession(session._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        <section className="sessions-section">
          <h3>All Study Sessions</h3>

          {sessions.length === 0 ? (
            <p className="empty-state">Your study planner is empty.</p>
          ) : (
            sessions.map((session) => (
              <div className="session-card" key={session._id}>
                <div className="session-info">
                  <h4>{session.subject} – {session.topic}</h4>
                  <p>
                    {new Date(session.studyDate).toLocaleDateString()}
                    {" · "}
                    {session.duration} minutes
                  </p>
                </div>

                <div className="session-actions">
  <span className={`status ${session.status.toLowerCase()}`}>
    {session.status}
  </span>

  <button
    className="edit-button"
    onClick={() => navigate(`/edit-session/${session._id}`)}
  >
    Edit
  </button>

  <button
    className="delete-button"
    onClick={() => deleteSession(session._id)}
  >
    Delete
  </button>
</div>
              </div>
            ))
          )}
        </section>

      </main>
    </div>
  );
}

export default Dashboard;
