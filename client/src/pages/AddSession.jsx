
import { useEffect, useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";

function AddSession() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    subject: "",
    topic: "",
    studyDate: "",
    duration: "",
    reminderTime: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);

  // Load existing session when editing
  useEffect(() => {
    if (!isEditing) return;

    const fetchSession = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          `https://learnora-ff1w.onrender.com/api/sessions/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load session");
        }

        const session = data.session || data;

        setFormData({
          subject: session.subject || "",
          topic: session.topic || "",
          studyDate: String(session.studyDate).slice(0, 10),
          duration: session.duration || "",
          reminderTime: session.reminderTime || ""
        });
      } catch (error) {
        setMessage(error.message);
      } finally {
        setFetching(false);
      }
    };

    fetchSession();
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/sessions/${id}`
          : "http://localhost:5000/api/sessions",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...formData,
            duration: Number(formData.duration)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save session");
      }

      alert(
        isEditing
          ? "Study session updated successfully!"
          : "Study session added successfully!"
      );

      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="dashboard-loading">Loading session...</div>;
  }

  return (
    <div className="add-session-page">
      <div className="add-session-card">

        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <h1>{isEditing ? "Edit Study Session" : "Add Study Session"}</h1>

        <p className="add-session-subtitle">
          {isEditing
            ? "Update your study plan and stay on track."
            : "Organize your learning and stay on track."}
        </p>

        <form onSubmit={handleSubmit}>
          <label>Subject</label>
          <input
            type="text"
            name="subject"
            placeholder="e.g. Computer Science"
            value={formData.subject}
            onChange={handleChange}
            required
          />

          <label>Topic</label>
          <input
            type="text"
            name="topic"
            placeholder="e.g. Machine Learning"
            value={formData.topic}
            onChange={handleChange}
            required
          />

          <div className="form-row">
            <div>
              <label>Study Date</label>
              <input
                type="date"
                name="studyDate"
                value={formData.studyDate}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Duration (minutes)</label>
              <input
                type="number"
                name="duration"
                placeholder="60"
                min="1"
                value={formData.duration}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <label>Reminder Time</label>
          <input
            type="time"
            name="reminderTime"
            value={formData.reminderTime}
            onChange={handleChange}
            required
          />

          {message && (
            <p className="error-message">{message}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? "Saving Session..."
              : isEditing
                ? "Update Study Session"
                : "Save Study Session"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddSession;
