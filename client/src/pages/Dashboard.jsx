
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Search and filter
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dailyGoal, setDailyGoal] = useState(() => {
  return Number(localStorage.getItem("dailyGoal")) || 120;
});

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const fetchSessions = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
        "https://learnora-ff1w.onrender.com/api/sessions",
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

  // Calculate reminder status
  const getReminderStatus = (session) => {
    if (session.status === "Completed") {
      return "Completed";
    }

    const datePart = String(session.studyDate).slice(0, 10);
    const today = getToday();

    if (datePart < today) return "Overdue";
    if (datePart > today) return "Upcoming";

    const [hours, minutes] = String(session.reminderTime)
      .split(":")
      .map(Number);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
      return "Upcoming";
    }

    const now = new Date(currentTime);

    if (
      now.getHours() > hours ||
      (now.getHours() === hours && now.getMinutes() >= minutes)
    ) {
      return "Due Now";
    }

    return "Upcoming";
  };

  // Update session status
  const updateStatus = async (session) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
`https://learnora-ff1w.onrender.com/api/sessions/${session._id}`,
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

  // Delete session
  const deleteSession = async (id) => {
    if (!window.confirm("Are you sure you want to delete this session?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://learnora-ff1w.onrender.com/api/sessions/${id}`,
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

  // Today's sessions
  const todaySessions = sessions.filter(
    (session) =>
      String(session.studyDate).slice(0, 10) === getToday()
  );

  // Search and filter all sessions
  const filteredSessions = sessions.filter((session) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      String(session.subject).toLowerCase().includes(search) ||
      String(session.topic).toLowerCase().includes(search);

    const reminderStatus = getReminderStatus(session);

    let matchesFilter = true;

    if (statusFilter === "Pending") {
      matchesFilter = session.status !== "Completed";
    } else if (statusFilter === "Completed") {
      matchesFilter = session.status === "Completed";
    } else if (statusFilter === "Overdue") {
      matchesFilter = reminderStatus === "Overdue";
    }

    return matchesSearch && matchesFilter;
  });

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
         const remainingMinutes = Math.max(
  dailyGoal - todayCompletedMinutes,
  0
);

const goalProgress =
  dailyGoal === 0
    ? 0
    : Math.min(
        Math.round((todayCompletedMinutes / dailyGoal) * 100),
        100
      );

const updateDailyGoal = (value) => {
  const goal = Number(value);

  if (goal > 0) {
    setDailyGoal(goal);
    localStorage.setItem("dailyGoal", String(goal));
  }
};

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

     <header className="dashboard-header">
  <div>
    <h1>Learnora</h1>
    <p>Plan Smart. Learn Better. Achieve More.</p>
  </div>

  <div className="dashboard-header-actions">
    <button
      className="dashboard-action-outline"
      onClick={() => navigate("/statistics")}
    >
      Study Statistics
    </button>

    <button
      className="logout-button"
      onClick={handleLogout}
    >
      Logout
    </button>
  </div>
</header>

      <main className="dashboard-main">

      <section className="welcome-section">
  <div>
    <h2>Welcome back, Pavithra!</h2>
    <p>Make today count. Keep moving towards your goals.</p>
  </div>

  <div className="dashboard-main-actions">
    <button
      className="dashboard-action-primary"
      onClick={() => navigate("/add-session")}
    >
      + Add Study Session
    </button>

    <button
      className="dashboard-action-outline"
      onClick={() => navigate("/weekly-planner")}
    >
      Weekly Study Planner
    </button>

    <button
      className="dashboard-action-outline"
      onClick={() => navigate("/focus-timer")}
    >
      Focus Timer
    </button>
  </div>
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
{/* Combined Daily Progress and Goal */}
<section className="progress-section combined-progress">
  <h3>Today's Learning Progress</h3>

  <div className="combined-progress-grid">
    <div>
      <div className="section-heading">
        <h4>Session Progress</h4>
        <span>{todayProgress}%</span>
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
          <strong>{todayCompletedMinutes}</strong> study minutes completed
        </p>
      </div>
    </div>

    <div>
      <div className="section-heading">
        <h4>Daily Study Goal 🎯</h4>
        <span>{goalProgress}% achieved</span>
      </div>

      <div className="daily-goal-controls">
        <label htmlFor="dailyGoal">Daily target (minutes)</label>

        <input
          id="dailyGoal"
          type="number"
          min="1"
          max="1440"
          value={dailyGoal}
          onChange={(event) => {
            const value = Number(event.target.value);

            if (value >= 1 && value <= 1440) {
              updateDailyGoal(value);
            }
          }}
        />
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${goalProgress}%` }}
        ></div>
      </div>

      <div className="daily-progress-details">
        <p>
          <strong>{todayCompletedMinutes}</strong> / {dailyGoal} minutes
        </p>

        <p>
          <strong>{remainingMinutes}</strong> minutes remaining
        </p>
      </div>

      <p className="goal-message">
        {goalProgress >= 100
          ? "Amazing! You achieved your daily study goal! 🎉"
          : "Keep going! Every minute brings you closer to your goal."}
      </p>
    </div>
  </div>
</section>

        {/* Today's Schedule */}
        <section className="sessions-section">
          <div className="section-heading">
            <h3>Today's Study Schedule</h3>
            <span>{todaySessions.length} sessions</span>
          </div>

          {todaySessions.length === 0 ? (
            <div className="empty-state">
              <h3>Start your first study session!</h3>
<p>Create your study plan and make today productive.</p>
<button
  className="dashboard-action-primary"
  onClick={() => navigate("/add-session")}
>
  + Create First Session
</button>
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
        </section>


        {/* All Sessions: Search and Filter */}
        <section className="sessions-section">
          <h3>All Study Sessions</h3>

          <div className="session-search-controls">
            <input
              type="text"
              placeholder="Search by subject or topic..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Sessions</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          {sessions.length === 0 ? (
            <div className="empty-state">
              <h3>Your study planner is empty.</h3>
              <p>Add your first study session to get started.</p>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="empty-state">
              <h3>No matching sessions found</h3>
              <p>Try another search term or filter.</p>
            </div>
          ) : (
            filteredSessions.map((session) => (
              <div className="session-card" key={session._id}>
                <div className="session-info">
                  <h4>{session.subject} – {session.topic}</h4>

                  <p>
                    {new Date(session.studyDate).toLocaleDateString()}
                    {" · "}
                    {session.duration} minutes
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
                    onClick={() =>
                      navigate(`/edit-session/${session._id}`)
                    }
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

      </main>
    </div>
  );
}

export default Dashboard;
