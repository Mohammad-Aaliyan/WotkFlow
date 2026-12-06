
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Dumbbell,
  History,
  RefreshCw,
  AlertCircle,
  TrendingUp
} from "lucide-react";

import { getHistoryFromApi } from "../services/workoutService";

const WorkoutHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getHistoryFromApi();

        if (active) {
          setHistory(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load workout history."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  const formatDuration = (seconds) => {
    const value = Math.max(0, Number(seconds) || 0);
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const remaining = value % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    return `${minutes}m ${remaining}s`;
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const totalSessions = history.length;

  const totalSeconds = history.reduce(
    (total, session) =>
      total + (Number(session.durationSeconds) || 0),
    0
  );

  const averageCompletion = totalSessions
    ? Math.round(
        history.reduce(
          (total, session) =>
            total + (Number(session.completionRate) || 0),
          0
        ) / totalSessions
      )
    : 0;

  return (
    <div className="workout-page">
      <div className="page-heading-row">
        <div>
          <span className="section-label">
            YOUR TRAINING RECORD
          </span>

          <h1>Workout History</h1>

          <p>
            Review your completed training sessions and track your consistency.
          </p>
        </div>

        <Link to="/workouts" className="secondary-button">
          <ArrowLeft size={17} />
          Workouts
        </Link>
      </div>

      {error && (
        <div className="form-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="workout-empty">
          <RefreshCw className="spin" size={25} />
          <p>Loading your training history...</p>
        </div>
      ) : history.length === 0 ? (
        <div className="workout-empty">
          <History size={34} />

          <h2>No completed sessions yet</h2>

          <p>
            Your workout sessions will appear here after you finish training.
          </p>

          <Link to="/workouts" className="primary-button">
            Explore workouts
          </Link>
        </div>
      ) : (
        <>
          <div className="history-overview">
            <div className="history-overview-card">
              <div className="history-overview-icon">
                <Dumbbell size={20} />
              </div>

              <span>Total sessions</span>
              <strong>{totalSessions}</strong>
            </div>

            <div className="history-overview-card">
              <div className="history-overview-icon">
                <Clock size={20} />
              </div>

              <span>Total training time</span>
              <strong>{formatDuration(totalSeconds)}</strong>
            </div>

            <div className="history-overview-card">
              <div className="history-overview-icon">
                <TrendingUp size={20} />
              </div>

              <span>Average completion</span>
              <strong>{averageCompletion}%</strong>
            </div>
          </div>

          <div className="history-list">
            {history.map((session, index) => {
              const sessionId =
                session._id || session.id || `session-${index}`;

              const completionRate = Math.min(
                100,
                Math.max(0, Number(session.completionRate) || 0)
              );

              return (
                <article
                  className="history-card"
                  key={sessionId}
                >
                  <div className="history-icon">
                    <Dumbbell size={22} />
                  </div>

                  <div className="history-main">
                    <strong>
                      {session.workoutName || "Workout session"}
                    </strong>

                    <span>
                      <CalendarDays size={14} />
                      {formatDate(session.completedAt)}
                    </span>
                  </div>

                  <div className="history-stat">
                    <strong>
                      {formatDuration(session.durationSeconds)}
                    </strong>

                    <span>
                      <Clock size={13} />
                      Duration
                    </span>
                  </div>

                  <div className="history-stat">
                    <strong>
                      {Number(session.completedExercises) || 0}/
                      {Number(session.totalExercises) || 0}
                    </strong>

                    <span>Exercises done</span>
                  </div>

                  <div className="history-rate">
                    {completionRate}%
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default WorkoutHistory;
