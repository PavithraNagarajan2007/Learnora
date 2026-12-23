
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

function SmartCoach() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dailyGoal = Number(localStorage.getItem("dailyGoal")) || 120;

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

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load study sessions.");
        }

        setSessions(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const recommendations = useMemo(() => {
    const pending = sessions.filter(
      (session) => session.status !== "Completed"
    );

    const getPriority = (session) => {
      const date = String(session.studyDate).slice(0, 10);

      if (date < todayString) return 1;
      if (date === todayString) return 2;
      return 3;
    };

    return [...pending]
      .sort((a, b) => {
        const priorityDifference =
          getPriority(a) - getPriority(b);

        if (priorityDifference !== 0) {
          return priorityDifference;
        }

        return String(a.reminderTime).localeCompare(
          String(b.reminderTime)
        );
      })
      .slice(0, 5);
  }, [sessions, todayString]);

  const todaySessions = sessions.filter(
    (session) =>
      String(session.studyDate).slice(0, 10) === todayString
  );

  const completedToday = todaySessions
    .filter((session) => session.status === "Completed")
    .reduce((total, session) => total + Number(session.duration), 0);

  const remainingGoal = Math.max(dailyGoal - completedToday, 0);

  const overdueCount = sessions.filter(
    (session) =>
      session.status !== "Completed" &&
      String(session.studyDate).slice(0, 10) < todayString
  ).length;

  const subjectInsights = useMemo(() => {
    const subjects = {};

    sessions.forEach((session) => {
      const subject = session.subject;

      if (!subjects[subject]) {
        subjects[subject] = { total: 0, completed: 0 };
      }

      subjects[subject].total += 1;

      if (session.status === "Completed") {
        subjects[subject].completed += 1;
      }
    });

    return Object.entries(subjects)
      .filter(([, data]) => data.total >= 2)
      .map(([subject, data]) => ({
        subject,
        rate: Math.round((data.completed / data.total) * 100),
        total: data.total,
      }))
      .sort((a, b) => a.rate - b.rate);
  }, [sessions]);

  const getReason = (session) => {
    const date = String(session.studyDate).slice(0, 10);

    if (date < todayString) {
      return "Overdue — prioritise this unfinished session.";
    }

    if (date === todayString) {
      return "Scheduled for today — keep your plan on track.";
    }

    return "Upcoming — prepare ahead of time.";
  };

  if (loading) {
    return <div className="dashboard-loading">Preparing your Smart Coach...</div>;
  }

  return (
    <div className="smart-coach-page">
      <header className="dashboard-header">
        <div>
          <h1>Learnora</h1>
          <p>Your personal Smart Study Coach</p>
        </div>

        <button onClick={() => navigate("/dashboard")}>
          Dashboard
        </button>
      </header>

      <main className="smart-coach-main">
        <section className="smart-coach-hero">
          <h2>Your Smart Study Coach ✨</h2>
          <p>
            Your study schedule, analysed into practical next steps.
            Let's make your learning more organised and productive.
          </p>
        </section>

        {error && <p className="dashboard-error">{error}</p>}

        {!error && (
          <>
            <section className="smart-coach-card">
              <h3>Today's Learning Overview</h3>

              <div className="stats-grid">
                <div className="stat-card">
                  <span>Pending Sessions</span>
                  <h2>{sessions.filter(s => s.status !== "Completed").length}</h2>
                </div>

                <div className="stat-card">
                  <span>Overdue Sessions</span>
                  <h2>{overdueCount}</h2>
                </div>

                <div className="stat-card">
                  <span>Goal Remaining</span>
                  <h2>{remainingGoal} min</h2>
                </div>

                <div className="stat-card">
                  <span>Today's Sessions</span>
                  <h2>{todaySessions.length}</h2>
                </div>
              </div>
            </section>

            <section className="smart-coach-card">
              <h3>Recommended Study Order 🎯</h3>

              {recommendations.length === 0 ? (
                <div className="empty-state">
                  <h3>You're all caught up!</h3>
                  <p>No pending sessions. Add a new session to continue.</p>
                  <button
                    className="smart-coach-button"
                    onClick={() => navigate("/add-session")}
                  >
                    Create Study Session
                  </button>
                </div>
              ) : (
                recommendations.map((session, index) => (
                  <div
                    className="smart-coach-recommendation"
                    key={session._id}
                  >
                    <h4>
                      {index + 1}. {session.subject} — {session.topic}
                    </h4>

                    <p>
                      {session.duration} minutes · {session.studyDate.slice(0, 10)}
                      {" · "}
                      {session.reminderTime}
                    </p>

                    <p>{getReason(session)}</p>

                    <button
                      className="smart-coach-button"
                      onClick={() =>
                        navigate(`/edit-session/${session._id}`)
                      }
                    >
                      View Study Session
                    </button>
                  </div>
                ))
              )}
            </section>

            <section className="smart-coach-card">
              <h3>Subject Learning Insights 📚</h3>

              {subjectInsights.length === 0 ? (
                <p>
                  Complete or add more sessions in the same subject
                  to unlock subject progress insights.
                </p>
              ) : (
                <>
                  <p>
                    These subjects have the lowest completion rates
                    among subjects with at least two sessions.
                  </p>

                  {subjectInsights.slice(0, 3).map((item) => (
                    <div className="smart-coach-insight" key={item.subject}>
                      <strong>{item.subject}</strong>
                      <p>
                        {item.rate}% completed · {item.total} total sessions
                      </p>
                    </div>
                  ))}
                </>
              )}
            </section>

            <p style={{ color: "#756b78", fontSize: "12px", textAlign: "center" }}>
              Recommendations are generated from your saved study schedule
              and completion progress.
            </p>
          </>
        )}
      </main>
    </div>
  );
}

export default SmartCoach;
