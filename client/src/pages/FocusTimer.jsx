
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

function FocusTimer() {
  const navigate = useNavigate();

  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [targetSeconds, setTargetSeconds] = useState(1500);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(1500);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  const startTimeRef = useRef(null);

  const today = new Date().toLocaleDateString("en-CA");
  const savedDate = localStorage.getItem("focusDate");

  const [dailyFocusSeconds, setDailyFocusSeconds] = useState(
    savedDate === today
      ? Number(localStorage.getItem("dailyFocusSeconds") || 0)
      : 0
  );

  const addDailyFocusTime = (duration) => {
    if (duration <= 0) return;

    const currentDate = new Date().toLocaleDateString("en-CA");
    const previousDate = localStorage.getItem("focusDate");

    const previousTotal =
      previousDate === currentDate
        ? Number(localStorage.getItem("dailyFocusSeconds") || 0)
        : 0;

    const newTotal = previousTotal + duration;

    localStorage.setItem("focusDate", currentDate);
    localStorage.setItem("dailyFocusSeconds", String(newTotal));

    setDailyFocusSeconds(newTotal);
  };

  const formatTime = (value) => {
    const hrs = Math.floor(value / 3600);
    const mins = Math.floor((value % 3600) / 60);
    const secs = value % 60;

    return hrs > 0
      ? `${hrs}h ${mins}m ${secs}s`
      : `${mins}m ${secs}s`;
  };

  const formatClock = (value) => {
    const mins = Math.floor(value / 60);
    const secs = value % 60;

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const currentElapsed =
        elapsedSeconds +
        Math.floor((Date.now() - startTimeRef.current) / 1000);

      if (currentElapsed >= targetSeconds) {
        const finalSegment = targetSeconds - elapsedSeconds;

        setElapsedSeconds(targetSeconds);
        setRemainingSeconds(0);
        setIsRunning(false);
        startTimeRef.current = null;

        addDailyFocusTime(finalSegment);
        setCompletedSessions((count) => count + 1);
      } else {
        setRemainingSeconds(targetSeconds - currentElapsed);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [isRunning, elapsedSeconds, targetSeconds]);

  const startTimer = () => {
    if (remainingSeconds <= 0) return;

    startTimeRef.current = Date.now();
    setIsRunning(true);
  };

  const pauseTimer = () => {
    if (!isRunning || !startTimeRef.current) return;

    const currentElapsed = Math.min(
      targetSeconds,
      elapsedSeconds +
        Math.floor((Date.now() - startTimeRef.current) / 1000)
    );

    const focusedNow = currentElapsed - elapsedSeconds;

    setElapsedSeconds(currentElapsed);
    setRemainingSeconds(targetSeconds - currentElapsed);
    setIsRunning(false);
    startTimeRef.current = null;

    addDailyFocusTime(focusedNow);
  };

  const resetTimer = () => {
    if (isRunning) {
      pauseTimer();
    }

    setIsRunning(false);
    setElapsedSeconds(0);
    setRemainingSeconds(targetSeconds);
    startTimeRef.current = null;
  };

  const applyDuration = () => {
    const newTarget = Number(minutes) * 60 + Number(seconds);

    if (newTarget <= 0 || newTarget > 86400) {
      alert("Please enter a duration between 1 second and 24 hours.");
      return;
    }

    setIsRunning(false);
    startTimeRef.current = null;
    setTargetSeconds(newTarget);
    setElapsedSeconds(0);
    setRemainingSeconds(newTarget);
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Focus Studio</h2>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </header>

      <section className="focus-timer-card">
        <h3>Focus Session</h3>

        <div className="timer-display">
          {formatClock(remainingSeconds)}
        </div>

        <p>
          {isRunning
            ? "Stay focused. You're doing great!"
            : remainingSeconds === 0
            ? "Focus session completed!"
            : "Ready when you are."}
        </p>
        <div className="focus-settings">
  <h3>Customize Your Focus Time</h3>

  <div className="focus-inputs">
    <div>
      <label>Minutes</label>
      <input
        type="number"
        min="0"
        max="1440"
        value={minutes}
        disabled={isRunning}
        onChange={(e) => setMinutes(e.target.value)}
      />
    </div>

    <div>
      <label>Seconds</label>
      <input
        type="number"
        min="0"
        max="59"
        value={seconds}
        disabled={isRunning}
        onChange={(e) => setSeconds(e.target.value)}
      />
    </div>
  </div>

  <button
    onClick={applyDuration}
    disabled={isRunning}
  >
    Apply Duration
  </button>
</div>

        <div className="timer-controls">
          {!isRunning ? (
            <button onClick={startTimer}>
              {elapsedSeconds > 0 ? "Resume" : "Start Focus"}
            </button>
          ) : (
            <button onClick={pauseTimer}>Pause</button>
          )}

          <button onClick={resetTimer}>Reset</button>
        </div>

        <div className="focus-summary">
          <h3>Current Session</h3>
          <p>Actual focused time: {formatTime(elapsedSeconds)}</p>
          <p>Target duration: {formatTime(targetSeconds)}</p>
        </div>

        <div className="focus-summary">
          <h3>Today's Focus Summary</h3>
          <p>Total focused time: {formatTime(dailyFocusSeconds)}</p>
          <p>Completed sessions: {completedSessions}</p>
        </div>
      </section>
    </div>
  );
}

export default FocusTimer;
