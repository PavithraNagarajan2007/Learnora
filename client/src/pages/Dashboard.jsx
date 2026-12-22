
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Update current time every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  // Get today's date in YYYY-MM-DD format
  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Fetch logged-in user's sessions
  const fetchSessions = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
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
      setError("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Mark session as Completed or Pending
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

  // Delete an individual session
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete session");
      }

      await fetchSessions();
    } catch (error) {
      setError(error.message);
    }
  };

  // Calculate reminder status
  
const getReminderStatus = (session) => {
  if (session.status === "Completed") {
    return "Completed";
  }

  const datePart = String(session.studyDate).slice(0, 10);
  const today = getToday();

  if (datePart < today) {
    return "Overdue";
  }

  if (datePart > today) {
    return "Upcoming";
  }

  const [hours, minutes] = String(session.reminderTime)
    .split(":")
    .map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return "Upcoming";
  }

  const now = new Date();

  if (
    now.getHours() > hours ||
    (now.getHours() === hours && now.getMinutes() >= minutes)
  ) {
    return "Due Now";
  }

  return "Upcoming";
};

  // Today's sessions
  const todaySessions = sessions.filter(
    (session) =>
      String(session.studyDate).slice(0, 10) === getToday()
  );

  // Overall statistics
  const completedSessions = sessions.filter(
    (session) => session.status === "Completed"
  );

  const completedMinutes = completedSessions.reduce(
    (total, session) => total + Number(session.duration),
    0
  );

  const progress =
    sessions.length === 0
      ? 0
      : Math.round(
          (completedSessions.length / sessions.length) * 100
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

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();

    navigate("/login", { replace: true });
  };

  if (loading) {
    return <div className="dashboard-loading">Loading Learnora...</div>;
  }

  return (
    <div className="dashboard">

      {/* Header */}
      <header className="dashboard-header">
        <div>
          <h1>Learnora</h1>
          <p>Plan Smart. Learn Better. Achieve More.</p>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </header>

      <main className="dashboard-main">

        {/* Welcome */}
        <section className="welcome-section">
          <div>
            <h2>Welcome back, {user.name || "Student"}!</h2>
            <p>Make today count. Keep moving towards your goals.</p>
          </div>

          <button onClick={() => navigate("/add-session")}>
            + Add Study Session
          </button>
        </section>

        {error && (
          <p className="dashboard-error">{error}</p>
        )}

        {/* Statistics */}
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

        {/* Today's Progress */}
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

        {/* Today's Study Schedule */}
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
<div>
  <span className="status">
    {session.status || "Pending"}
  </span>

  {session.status !== "Completed" && (
    <span className="status">
      {getReminderStatus(session)}
    </span>
  )}
</div>
                </div>

                <div className="session-actions">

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
                    onClick={() =>
                      navigate(`/edit-session/${session._id}`)
                    }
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

{/* All Study Sessions */}
<section className="sessions-section">
  <h3>All Study Sessions</h3>

  {sessions.length === 0 ? (
    <p className="empty-state">
      Your study planner is empty.
    </p>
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
       <div>
  <span className="status">
    {session.status || "Pending"}
  </span>

  {session.status !== "Completed" && (
    <span className="status">
      {getReminderStatus(session)}
    </span>
  )}
</div>

          <button
            type="button"
            className="complete-button"
            onClick={() => updateStatus(session)}
          >
            {session.status === "Completed"
              ? "Undo"
              : "Mark Completed"}
          </button>

          <button
            type="button"
            className="edit-button"
            onClick={() => navigate(`/edit-session/${session._id}`)}
          >
            Edit
          </button>

          <button
            type="button"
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

              </section>

      </main>
    </div>
  );
}

export default Dashboard;