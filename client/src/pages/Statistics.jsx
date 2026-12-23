
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Statistics() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          throw new Error("Unable to load study statistics.");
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

  const completedSessions = sessions.filter(
    (session) => session.status === "Completed"
  );

  const pendingSessions = sessions.filter(
    (session) => session.status !== "Completed"
  );

  const completedMinutes = completedSessions.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  );

  const totalMinutes = sessions.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  );

  const completionRate = sessions.length
    ? Math.round((completedSessions.length / sessions.length) * 100)
    : 0;

  const subjectStats = {};

  completedSessions.forEach((session) => {
    const subject = session.subject || "Other";
    subjectStats[subject] =
      (subjectStats[subject] || 0) + Number(session.duration || 0);
  });

  const maxSubjectMinutes = Math.max(
    ...Object.values(subjectStats),
    1
  );

  if (loading) return <p>Loading statistics...</p>;

  if (error) return <p>{error}</p>;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Study Statistics</h2>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <h3>Total Sessions</h3>
          <p>{sessions.length}</p>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <p>{completedSessions.length}</p>
        </div>

        <div className="stat-card">
          <h3>Pending</h3>
          <p>{pendingSessions.length}</p>
        </div>

        <div className="stat-card">
          <h3>Study Time</h3>
          <p>{(completedMinutes / 60).toFixed(1)} hrs</p>
        </div>
      </section>

      <section className="dashboard-section">
        <h3>Overall Completion</h3>
        <h2>{completionRate}%</h2>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
          ></div>
        </div>
        <p>
          {completedSessions.length} of {sessions.length} sessions completed
        </p>
      </section>

      <section className="dashboard-section">
        <h3>Subject-wise Study Time</h3>

        {Object.keys(subjectStats).length === 0 ? (
          <p>No completed study sessions yet.</p>
        ) : (
          Object.entries(subjectStats).map(([subject, minutes]) => (
            <div className="subject-stat" key={subject}>
              <div className="subject-stat-heading">
                <strong>{subject}</strong>
                <span>{(minutes / 60).toFixed(1)} hrs</span>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(minutes / maxSubjectMinutes) * 100}%`,
                  }}
                ></div>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="dashboard-section">
        <h3>Study Summary</h3>
        <p>Total planned time: {(totalMinutes / 60).toFixed(1)} hours</p>
        <p>Completed study time: {(completedMinutes / 60).toFixed(1)} hours</p>
        <p>Remaining sessions: {pendingSessions.length}</p>
      </section>
    </div>
  );
}

export default Statistics;
