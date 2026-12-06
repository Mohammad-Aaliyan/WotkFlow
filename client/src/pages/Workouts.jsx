
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus, Search, Clock, Dumbbell, ArrowRight, Trash2, RefreshCw
} from "lucide-react";
import {
  getWorkoutsFromApi,
  deleteWorkoutFromApi
} from "../services/workoutService";

const Workouts = () => {
  const [workouts, setWorkouts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWorkouts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getWorkoutsFromApi();
      setWorkouts(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your workouts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkouts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this workout?")) return;

    try {
      await deleteWorkoutFromApi(id);
      setWorkouts((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete this workout.");
    }
  };

  const filtered = workouts.filter((workout) =>
    workout.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="workout-page">
      <div className="page-heading-row">
        <div>
          <span className="section-label">TRAINING CENTRE</span>
          <h1>My Workouts</h1>
          <p>Build routines, organise exercises and track your training.</p>
        </div>
        <Link to="/workout-builder" className="primary-button">
          <Plus size={18} /> Create workout
        </Link>
      </div>

      <div className="workout-toolbar">
        <div className="workout-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your workouts..."
          />
        </div>
        <Link to="/exercises" className="secondary-button">
          <Dumbbell size={17} /> Exercise library
        </Link>
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <div className="workout-empty">
          <RefreshCw className="spin" size={25} />
          <p>Loading your workouts...</p>
        </div>
      ) : (
        <>
          <div className="workout-summary">
            <div>
              <strong>{workouts.length}</strong>
              <span>Saved workouts</span>
            </div>
            <div>
              <strong>
                {workouts.reduce(
                  (total, item) => total + (item.exercises?.length || 0),
                  0
                )}
              </strong>
              <span>Total exercises</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="workout-empty">
              <div className="empty-icon"><Dumbbell size={28} /></div>
              <h2>{search ? "No matching workouts" : "Your workout library is empty"}</h2>
              <p>
                {search
                  ? "Try another search term."
                  : "Create your first routine to start organising your training."}
              </p>
              {!search && (
                <Link to="/workout-builder" className="primary-button">
                  <Plus size={17} /> Build your first workout
                </Link>
              )}
            </div>
          ) : (
            <div className="workout-list-grid">
              {filtered.map((workout) => (
                <article className="workout-list-card" key={workout.id}>
                  <div className="workout-card-symbol"><Dumbbell size={25} /></div>
                  <div className="workout-card-top">
                    <span className="workout-category">
                      {workout.category || "Custom routine"}
                    </span>
                    <button
                      className="icon-action"
                      onClick={() => handleDelete(workout.id)}
                      title="Delete workout"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <h2>{workout.name}</h2>
                  <p>{workout.description || "Your personal training routine."}</p>

                  <div className="workout-card-meta">
                    <span>
                      <Dumbbell size={15} /> {workout.exercises?.length || 0} exercises
                    </span>
                    <span>
                      <Clock size={15} /> {workout.duration || 30} min
                    </span>
                  </div>

                  <Link to={`/workouts/${workout.id}`} className="workout-card-link">
                    View workout <ArrowRight size={16} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Workouts;
