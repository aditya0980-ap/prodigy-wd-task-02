
import { useEffect, useRef, useState } from "react";
import "./App.css";

function formatTime(time) {
  const centiseconds = Math.floor(time / 10);

  const hours = Math.floor(centiseconds / 360000);
  const minutes = Math.floor((centiseconds % 360000) / 6000);
  const seconds = Math.floor((centiseconds % 6000) / 100);
  const milliseconds = centiseconds % 100;

  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    milliseconds: String(milliseconds).padStart(2, "0"),
  };
}

function formatLapTime(time) {
  const t = formatTime(time);
  return `${t.minutes}:${t.seconds}.${t.milliseconds}`;
}

function App() {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  const startTimeRef = useRef(0);
  const elapsedRef = useRef(0);
  const animationRef = useRef(null);
  const lastLapRef = useRef(0);

  // Stopwatch animation
  useEffect(() => {
    if (!isRunning) return;

    const updateTimer = () => {
      const currentTime =
        performance.now() - startTimeRef.current;

      elapsedRef.current = currentTime;
      setElapsedTime(currentTime);

      animationRef.current =
        requestAnimationFrame(updateTimer);
    };

    animationRef.current =
      requestAnimationFrame(updateTimer);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [isRunning]);

  // Start and pause
  const handleStartPause = () => {
    if (!isRunning) {
      startTimeRef.current =
        performance.now() - elapsedRef.current;

      setIsRunning(true);
    } else {
      setIsRunning(false);
    }
  };

  // Reset stopwatch
  const handleReset = () => {
    setIsRunning(false);

    cancelAnimationFrame(animationRef.current);

    elapsedRef.current = 0;
    lastLapRef.current = 0;
    startTimeRef.current = 0;

    setElapsedTime(0);
    setLaps([]);
  };

  // Record lap
  const handleLap = () => {
    if (!isRunning) return;

    const currentTime = elapsedRef.current;
    const lapDuration = currentTime - lastLapRef.current;

    lastLapRef.current = currentTime;

    setLaps((previousLaps) => [
      {
        id: previousLaps.length + 1,
        duration: lapDuration,
        total: currentTime,
      },
      ...previousLaps,
    ]);
  };

  // Clear lap history
  const handleClearLaps = () => {
    setLaps([]);
    lastLapRef.current = elapsedRef.current;
  };

  const time = formatTime(elapsedTime);

  const bestLap =
    laps.length > 0
      ? Math.min(...laps.map((lap) => lap.duration))
      : null;

  const slowestLap =
    laps.length > 0
      ? Math.max(...laps.map((lap) => lap.duration))
      : null;

  return (
    <div className="app-container">

      {/* Header */}
      <header className="header">
        <a href="#home" className="logo">
          CHRONO<span>.</span>
        </a>

        <p>PRECISION TIMEKEEPING</p>
      </header>

      {/* Stopwatch */}
      <main className="stopwatch-card">

        <div className={`status ${isRunning ? "running" : ""}`}>
          <span className="status-dot"></span>
          {isRunning
            ? "STOPWATCH RUNNING"
            : elapsedTime > 0
              ? "STOPWATCH PAUSED"
              : "READY TO START"}
        </div>

        {/* Timer */}
        <div className="timer">
          <span>{time.hours}</span>
          <span className="colon">:</span>
          <span>{time.minutes}</span>
          <span className="colon">:</span>
          <span>{time.seconds}</span>

          <span className="milliseconds">
            .{time.milliseconds}
          </span>
        </div>

        <p className="timer-label">
          HOURS : MINUTES : SECONDS
        </p>

        {/* Controls */}
        <div className="controls">

          <button
            className="control-btn secondary"
            onClick={handleReset}
          >
            ↻ Reset
          </button>

          <button
            className="control-btn primary"
            onClick={handleStartPause}
          >
            {isRunning ? "Ⅱ Pause" : elapsedTime > 0 ? "▶ Resume" : "▶ Start"}
          </button>

          <button
            className="control-btn secondary"
            onClick={handleLap}
            disabled={!isRunning}
          >
            ⚑ Lap
          </button>

        </div>

        {/* Statistics */}
        <div className="statistics">

          <div className="stat-box">
            <span className="stat-label">TOTAL LAPS</span>
            <span className="stat-value">
              {String(laps.length).padStart(2, "0")}
            </span>
          </div>

          <div className="stat-box">
            <span className="stat-label">BEST LAP</span>
            <span className="stat-value">
              {bestLap !== null
                ? formatLapTime(bestLap)
                : "--:--.--"}
            </span>
          </div>

          <div className="stat-box">
            <span className="stat-label">SLOWEST LAP</span>
            <span className="stat-value">
              {slowestLap !== null
                ? formatLapTime(slowestLap)
                : "--:--.--"}
            </span>
          </div>

        </div>

        {/* Lap History */}
        <section className="lap-section">

          <div className="lap-header">
            <h2>Lap History</h2>

            <button
              className="clear-btn"
              onClick={handleClearLaps}
              disabled={laps.length === 0}
            >
              Clear All
            </button>
          </div>

          {laps.length === 0 ? (
            <div className="empty-state">
              <p>No laps recorded yet</p>
              <span>
                Start the stopwatch and press Lap.
              </span>
            </div>
          ) : (
            <div className="lap-list">

              <div className="lap-item lap-heading">
                <span>Lap</span>
                <span>Lap Time</span>
                <span>Total Time</span>
              </div>

              {laps.map((lap, index) => (
                <div className="lap-item" key={lap.id}>
                  <span className="lap-number">
                    {laps.length - index}
                  </span>

                  <span className="lap-time">
                    {formatLapTime(lap.duration)}
                  </span>

                  <span>
                    {formatLapTime(lap.total)}
                  </span>
                </div>
              ))}

            </div>
          )}

        </section>

      </main>

      <footer>
        CHRONO © 2026 | BUILT WITH REACT
      </footer>

    </div>
  );
}

export default App;
