
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Check,
  Clock,
  Pause,
  Play,
  Square,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Timer,
  Dumbbell
} from "lucide-react";

import {
  getWorkoutFromApi,
  saveSessionToApi
} from "../services/workoutService";

const ActiveWorkout = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const [completedSets, setCompletedSets] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const loadWorkout = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getWorkoutFromApi(id);

        if (active) setWorkout(data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load this workout."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadWorkout();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!running || !workout || saving) return;

    const timer = setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [running, workout, saving]);

  const formatTime = (value) => {
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const secs = value % 60;

    return hours > 0
      ? `${hours.toString().padStart(2, "0")}:${minutes
          .toString()
          .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
      : `${minutes.toString().padStart(2, "0")}:${secs
          .toString()
          .padStart(2, "0")}`;
  };

  const getSetCount = (exercise) =>
    Math.max(1, Number(exercise.sets) || 3);

  const isSetCompleted = (exerciseIndex, setIndex) =>
    (completedSets[exerciseIndex] || []).includes(setIndex);

  const toggleSet = (exerciseIndex, setIndex) => {
    if (saving) return;

    setCompletedSets((current) => {
      const existing = current[exerciseIndex] || [];

      const updated = existing.includes(setIndex)
        ? existing.filter((item) => item !== setIndex)
        : [...existing, setIndex];

      return {
        ...current,
        [exerciseIndex]: updated
      };
    });
  };

  if (loading) {
    return (
      <div className="workout-empty">
        <RefreshCw className="spin" size={25} />
        <p>Loading workout...</p>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="workout-empty">
        <AlertCircle size={30} />
        <h2>Workout not found</h2>
        <p>{error || "This workout could not be loaded."}</p>
        <Link to="/workouts" className="primary-button">
          Return to workouts
        </Link>
      </div>
    );
  }

  const workoutExercises = Array.isArray(workout.exercises)
    ? workout.exercises
    : [];

  const totalSets = workoutExercises.reduce(
    (total, exercise) => total + getSetCount(exercise),
    0
  );

  const completedSetCount = workoutExercises.reduce(
    (total, exercise, exerciseIndex) =>
      total + (completedSets[exerciseIndex] || []).length,
    0
  );

  const completedExercises = workoutExercises.filter(
    (exercise, exerciseIndex) =>
      (completedSets[exerciseIndex] || []).length >=
      getSetCount(exercise)
  ).length;

  const progress = totalSets
    ? (completedSetCount / totalSets) * 100
    : 0;

  const finishWorkout = async () => {
    if (saving) return;

    if (!window.confirm("Finish and save this workout session?")) {
      return;
    }

    try {
      setSaving(true);
      setRunning(false);
      setError("");

      const sessionData = {
        workoutId: workout._id || workout.id,
        workoutName: workout.name,
        durationSeconds: seconds,
        totalExercises: workoutExercises.length,
        completedExercises,
        completionRate: workoutExercises.length
          ? Math.round(
              (completedExercises / workoutExercises.length) * 100
            )
          : 0,
        exercises: workoutExercises.map((exercise, index) => {
          const setCount = getSetCount(exercise);
          const completed = completedSets[index] || [];

          return {
            name: exercise.name,
            sets: setCount,
            reps: exercise.reps || 0,
            duration: exercise.duration || 0,
            restSeconds: exercise.restSeconds || 0,
            completedSets: completed,
            completed: completed.length >= setCount
          };
        })
      };

      await saveSessionToApi(sessionData);

      navigate("/workout-history", {
        state: {
          message: "Workout session saved successfully."
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save this session."
      );

      setSaving(false);
      setRunning(false);
    }
  };

  return (
    <div className="active-workout-page">
      <div className="active-workout-header">
        <Link
          to={`/workouts/${workout.id || workout._id}`}
          className="back-link"
        >
          <ArrowLeft size={17} />
          Exit session
        </Link>

        <span>ACTIVE TRAINING</span>
      </div>

      <div className="active-workout-content">
        <div className="active-workout-title">
          <span className="section-label">YOUR SESSION</span>
          <h1>{workout.name}</h1>
          <p>
            Follow your exercise instructions and complete each
            set at a comfortable pace.
          </p>
        </div>

        {error && (
          <div className="form-error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        <div className="session-timer-card">
          <Clock size={22} />
          <span>SESSION TIME</span>
          <strong>{formatTime(seconds)}</strong>

          <button
            className="secondary-button"
            onClick={() => setRunning((value) => !value)}
            disabled={saving}
          >
            {running ? <Pause size={17} /> : <Play size={17} />}
            {running ? "Pause timer" : "Resume timer"}
          </button>
        </div>

        <div className="session-progress">
          <div>
            <strong>Workout progress</strong>
            <span>
              {completedSetCount} / {totalSets} sets completed
            </span>
          </div>

          <div className="progress-track">
            <div style={{ width: `${progress}%` }} />
          </div>

          <div className="session-progress-summary">
            <span>
              {completedExercises} of {workoutExercises.length} exercises
              completed
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>

        <div className="session-exercise-list">
          {workoutExercises.length === 0 ? (
            <div className="workout-empty">
              <p>This workout has no exercises.</p>
            </div>
          ) : (
            workoutExercises.map((exercise, index) => {
              const setCount = getSetCount(exercise);
              const doneCount =
                (completedSets[index] || []).length;
              const isDone = doneCount >= setCount;

              return (
                <article
                  className={`session-exercise ${
                    isDone ? "exercise-complete" : ""
                  }`}
                  key={
                    exercise.instanceId ||
                    exercise._id ||
                    exercise.id ||
                    index
                  }
                >
                  <div className="session-exercise-top">
                    <div className="selected-exercise-number">
                      {index + 1}
                    </div>

                    <div className="session-exercise-info">
                      <strong>{exercise.name}</strong>
                      <span>
                        {exercise.category || "General"}
                        {" · "}
                        {exercise.equipment || "No equipment"}
                      </span>
                    </div>

                    <span className="session-exercise-count">
                      {doneCount}/{setCount}
                    </span>
                  </div>

                  <div className="session-exercise-prescription">
                    <div>
                      <Dumbbell size={15} />
                      <span>
                        {setCount} sets ×{" "}
                        {exercise.duration
                          ? `${exercise.duration} sec`
                          : `${exercise.reps || 10} reps`}
                      </span>
                    </div>

                    <div>
                      <Timer size={15} />
                      <span>
                        {exercise.restSeconds || 60}s rest
                      </span>
                    </div>
                  </div>

                  {exercise.instructions && (
                    <p className="session-exercise-instructions">
                      {exercise.instructions}
                    </p>
                  )}

                  <div className="session-set-list">
                    {Array.from(
                      { length: setCount },
                      (_, setIndex) => {
                        const done = isSetCompleted(index, setIndex);

                        return (
                          <button
                            type="button"
                            key={setIndex}
                            className={`session-set-button ${
                              done ? "completed" : ""
                            }`}
                            onClick={() =>
                              toggleSet(index, setIndex)
                            }
                            disabled={saving}
                          >
                            <span>
                              {done ? (
                                <Check size={15} />
                              ) : (
                                setIndex + 1
                              )}
                            </span>

                            <strong>
                              Set {setIndex + 1}
                            </strong>

                            <small>
                              {exercise.duration
                                ? `${exercise.duration}s`
                                : `${exercise.reps || 10} reps`}
                            </small>
                          </button>
                        );
                      }
                    )}
                  </div>

                  {isDone && (
                    <div className="session-exercise-complete-label">
                      <Check size={15} />
                      All sets completed
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        <button
          className="primary-button finish-workout-button"
          onClick={finishWorkout}
          disabled={saving}
        >
          {saving ? (
            <RefreshCw className="spin" size={17} />
          ) : (
            <Square size={17} />
          )}
          {saving ? "Saving session..." : "Finish and save workout"}
        </button>
      </div>
    </div>
  );
};

export default ActiveWorkout;
