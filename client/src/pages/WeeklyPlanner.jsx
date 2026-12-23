
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function WeeklyPlanner() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [weekStart, setWeekStart] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;

    today.setDate(today.getDate() + mondayOffset);
    today.setHours(0, 0, 0, 0);

    return today;
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
         "https://learnora-ff1w.onrender.com/api/sessions",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load study sessions.");
        }

        const data = await response.json();
        setSessions(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const weekDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  const weekEnd = weekDates[6];

  const weekSessions = sessions.filter((session) =>
    weekDates.some(
      (date) => getDateKey(date) === session.studyDate?.slice(0, 10)
    )
  );

  const completedSessions = weekSessions.filter(
    (session) => session.status === "Completed"
  );

  const completedMinutes = completedSessions.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  );

  const changeWeek = (amount) => {
    const newDate = new Date(weekStart);
    newDate.setDate(newDate.getDate() + amount * 7);
    setWeekStart(newDate);
  };

  const goToCurrentWeek = () => {
    const today = new Date();
    const day = today.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;

    today.setDate(today.getDate() + mondayOffset);
    today.setHours(0, 0, 0, 0);

    setWeekStart(today);
  };

  const formatDate = (date) =>
    date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });

  const formatTime = (time) => {
    if (!time) return "Time not set";

    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const isCurrentWeek = getDateKey(weekStart) === (() => {
    const today = new Date();
    const day = today.getDay();
    today.setDate(today.getDate() + (day === 0 ? -6 : 1 - day));
    return getDateKey(today);
  })();

  if (loading) return <p>Loading weekly planner...</p>;

  if (error) return <p>{error}</p>;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Weekly Study Planner</h2>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </header>

      <section className="weekly-planner-section">
        <div className="weekly-navigation">
          <button onClick={() => changeWeek(-1)}>
            ← Previous
          </button>

          <div className="weekly-date-heading">
            <h3>
              {formatDate(weekStart)} – {formatDate(weekEnd)}
            </h3>
            <p>
              {weekStart.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          <button onClick={() => changeWeek(1)}>
            Next →
          </button>
        </div>

        <button
          className="today-week-button"
          onClick={goToCurrentWeek}
          disabled={isCurrentWeek}
        >
          Today
        </button>

        <div className="weekly-summary-cards">
          <div>
            <span>Total Sessions</span>
            <h3>{weekSessions.length}</h3>
          </div>

          <div>
            <span>Completed</span>
            <h3>{completedSessions.length}</h3>
          </div>

          <div>
            <span>Pending</span>
            <h3>{weekSessions.length - completedSessions.length}</h3>
          </div>

          <div>
            <span>Study Time</span>
            <h3>{(completedMinutes / 60).toFixed(1)} hrs</h3>
          </div>
        </div>

        <div className="weekly-calendar">
          {weekDates.map((date) => {
            const dateKey = getDateKey(date);

            const daySessions = sessions.filter(
              (session) =>
                session.studyDate?.slice(0, 10) === dateKey
            );

            const isToday = dateKey === getDateKey(new Date());

            return (
              <div
                className={`planner-day-card ${isToday ? "today-card" : ""}`}
                key={dateKey}
              >
                <div className="planner-day-heading">
                  <div>
                    <span>
                      {date.toLocaleDateString("en-IN", {
                        weekday: "short",
                      })}
                    </span>
                    <h3>{date.getDate()}</h3>
                  </div>

                  {isToday && <span className="today-label">Today</span>}
                </div>

                {daySessions.length === 0 ? (
                  <p className="planner-empty">No study sessions</p>
                ) : (
                  daySessions.map((session) => (
                    <div className="planner-session" key={session._id}>
                      <strong>{session.subject}</strong>
                      <p>{session.topic}</p>
                      <p>{formatTime(session.reminderTime)}</p>
                      <span
                        className={
                          session.status === "Completed"
                            ? "planner-completed"
                            : "planner-pending"
                        }
                      >
                        {session.status}
                      </span>

                      <button
                        onClick={() =>
                          navigate(`/edit-session/${session._id}`)
                        }
                      >
                        Edit
                      </button>
                    </div>
                  ))
                )}

                <button
                  className="planner-add-button"
                  onClick={() => navigate("/add-session")}
                >
                  + Add Session
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default WeeklyPlanner;
