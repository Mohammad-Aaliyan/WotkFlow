
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Dumbbell,
  Play,
  Trash2,
  LoaderCircle,
  AlertCircle,
  Timer,
  CheckCircle2
} from "lucide-react";
import {
  getWorkoutFromApi,
  deleteWorkoutFromApi
} from "../services/workoutService";

const WorkoutDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadWorkout = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getWorkoutFromApi(id);

        if (active) {
          setWorkout(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Could not load this workout."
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

  const handleDelete = async () => {
    if (!window.confirm("Delete this workout?")) return;

    try {
      setDeleting(true);
      setError("");

      await deleteWorkoutFromApi(id);

      navigate("/workouts", {
        state: {
          message: "Workout deleted successfully."
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not delete this workout."
      );
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="workout-empty">
        <LoaderCircle
          size={30}
          className="exercise-library-spinner"
        />
        <p>Loading workout...</p>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="workout-empty">
        <AlertCircle size={30} />
        <h2>Workout not found</h2>
        <p>{error || "This workout may have been deleted."}</p>
        <Link to="/workouts" className="primary-button">
          Back to workouts
        </Link>
      </div>
    );
  }

  const workoutExercises = Array.isArray(workout.exercises)
    ? workout.exercises
    : [];

  const getEquipment = (equipment) => {
    if (Array.isArray(equipment)) {
      return equipment.length ? equipment.join(", ") : "No equipment";
    }

    return equipment || "No equipment";
  };

  const getMuscles = (muscleGroups) => {
    if (Array.isArray(muscleGroups)) return muscleGroups;
    if (typeof muscleGroups === "string" && muscleGroups.trim()) {
      return muscleGroups.split(",").map((item) => item.trim());
    }
    return [];
  };

  const workoutId = workout.id || workout._id || id;
  const startPath = `/workouts/${workoutId}/start`;

  return (
    <div className="workout-page">
      <Link to="/workouts" className="back-link">
        <ArrowLeft size={17} />
        Back to workouts
      </Link>

      {error && (
        <div className="exercise-library-message error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <section className="workout-detail-hero">
        <span className="section-label">
          {workout.category || "General"}
        </span>

        <h1>{workout.name}</h1>

        <p>
          {workout.description || "Your personal training routine."}
        </p>

        <div className="workout-detail-meta">
          <span>
            <Dumbbell size={17} />
            {workoutExercises.length} exercises
          </span>

          <span>
            <Clock size={17} />
            {workout.duration || 0} minutes
          </span>
        </div>

        <div className="workout-detail-actions">
          <Link to={startPath} className="primary-button">
            <Play size={17} />
            Start workout
          </Link>

          <button
            className="secondary-button"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <LoaderCircle
                size={17}
                className="exercise-library-spinner"
              />
            ) : (
              <Trash2 size={17} />
            )}
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </section>

      <section className="builder-panel detail-exercise-panel">
        <div className="detail-exercise-heading">
          <div>
            <span className="section-label">YOUR ROUTINE</span>
            <h2>Exercise sequence</h2>
          </div>

          <span className="detail-exercise-total">
            {workoutExercises.length} exercises
          </span>
        </div>

        {workoutExercises.length === 0 ? (
          <div className="builder-empty">
            <Dumbbell size={27} />
            <p>This workout does not contain any exercises.</p>
          </div>
        ) : (
          <div className="detail-exercise-list">
            {workoutExercises.map((exercise, index) => {
              const muscles = getMuscles(exercise.muscleGroups);
              const duration = Number(exercise.duration) || 0;

              return (
                <article
                  className="detail-exercise detail-exercise-expanded"
                  key={
                    exercise.instanceId ||
                    exercise.id ||
                    `${exercise.name}-${index}`
                  }
                >
                  <div className="detail-exercise-top">
                    <span className="selected-exercise-number">
                      {index + 1}
                    </span>

                    <div className="detail-exercise-name">
                      <strong>{exercise.name}</strong>
                      <span>
                        {exercise.category || "Other"}
                        {" · "}
                        {getEquipment(exercise.equipment)}
                      </span>
                    </div>

                    <span className="detail-prescription">
                      {exercise.sets || 3} sets ×{" "}
                      {duration > 0
                        ? `${duration} sec`
                        : `${exercise.reps || 10} reps`}
                    </span>
                  </div>

                  <div className="detail-exercise-extra">
                    <span>
                      <Timer size={15} />
                      Rest: {exercise.restSeconds ?? 60} seconds
                    </span>

                    {exercise.difficulty && (
                      <span>{exercise.difficulty}</span>
                    )}
                  </div>

                  {muscles.length > 0 && (
                    <div className="detail-muscle-groups">
                      {muscles.map((muscle, muscleIndex) => (
                        <span key={`${muscle}-${muscleIndex}`}>
                          {muscle}
                        </span>
                      ))}
                    </div>
                  )}

                  {exercise.instructions && (
                    <p className="detail-exercise-instructions">
                      {exercise.instructions}
                    </p>
                  )}

                  {exercise.isCustom && (
                    <span className="detail-custom-label">
                      Personal exercise
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="workout-detail-bottom">
        <div>
          <CheckCircle2 size={18} />
          <span>
            Complete each set at your own pace. Rest when needed.
          </span>
        </div>

        <Link to={startPath} className="primary-button">
          <Play size={17} />
          Start this workout
        </Link>
      </div>
    </div>
  );
};

export default WorkoutDetails;
