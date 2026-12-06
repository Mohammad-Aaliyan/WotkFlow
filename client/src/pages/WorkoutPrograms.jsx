
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  Dumbbell,
  Play,
  Target,
  X,
} from "lucide-react";
import {
  getWorkoutPrograms,
  getActiveProgram,
  enrollInProgram,
  clearActiveProgram,
} from "../services/workoutProgramService";

const levels = ["All", "Beginner", "Apprentice", "Pro"];

const WorkoutPrograms = () => {
  const navigate = useNavigate();
  const programs = getWorkoutPrograms();

  const [selectedLevel, setSelectedLevel] = useState("All");
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [activeProgram, setActiveProgram] = useState(getActiveProgram);
  const [message, setMessage] = useState("");
  const [showSchedule, setShowSchedule] = useState(true);

  const filteredPrograms = useMemo(() => {
    if (selectedLevel === "All") return programs;

    return programs.filter(
      (program) => program.level === selectedLevel
    );
  }, [programs, selectedLevel]);

  const handleEnroll = (program) => {
    try {
      const enrollment = enrollInProgram(program.id);
      setActiveProgram(enrollment);
      setMessage(`${program.title} is now your active program.`);
      setSelectedProgram(null);
    } catch (error) {
      setMessage(error.message || "Could not select this program.");
    }
  };

  const handleRemoveProgram = () => {
    if (
      !window.confirm(
        "Are you sure you want to remove your active workout program?"
      )
    ) {
      return;
    }

    clearActiveProgram();
    setActiveProgram(null);
    setMessage("Your active program has been removed.");
  };

  const getProgramColor = (level) => {
    if (level === "Beginner") return "beginner";
    if (level === "Apprentice") return "apprentice";
    return "pro";
  };

  const completedCount = activeProgram?.completedDays?.length || 0;
  const totalWorkoutDays =
    activeProgram?.schedule?.filter((day) => !day.restDay).length || 0;
  const progress =
    totalWorkoutDays > 0
      ? Math.min(100, (completedCount / totalWorkoutDays) * 100)
      : 0;

  return (
    <div className="workout-programs-page">
      <section className="workout-programs-hero">
        <div className="workout-programs-hero-content">
          <span className="workout-programs-eyebrow">
            TRAIN WITH A PLAN
          </span>
          <h1>Find your training program.</h1>
          <p>
            Choose a structured workout plan that matches your experience,
            equipment, and fitness goals.
          </p>
          <div className="workout-programs-hero-points">
            <span><CheckCircle2 size={16} /> Structured weekly plans</span>
            <span><CheckCircle2 size={16} /> Exercise-by-exercise guidance</span>
            <span><CheckCircle2 size={16} /> Track your progress</span>
          </div>
        </div>

        <div className="workout-programs-hero-art" aria-hidden="true">
          <div className="workout-programs-art-circle">
            <Dumbbell size={58} />
          </div>
          <div className="workout-programs-art-line" />
          <span>CONSISTENCY</span>
        </div>
      </section>

      {message && (
        <div className="workout-programs-message" role="status">
          <CheckCircle2 size={18} />
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {activeProgram && (
        <section className="workout-programs-active">
          <div className="workout-programs-active-top">
            <div>
              <span className="workout-programs-active-label">
                <CheckCircle2 size={15} /> YOUR ACTIVE PROGRAM
              </span>
              <h2>{activeProgram.title}</h2>
              <p>
                {activeProgram.level} · {activeProgram.duration} ·{" "}
                {activeProgram.daysPerWeek} days per week
              </p>
            </div>

            <button
              type="button"
              className="workout-programs-remove"
              onClick={handleRemoveProgram}
            >
              Remove program
            </button>
          </div>

          <div className="workout-programs-active-progress">
            <div className="workout-programs-progress-heading">
              <span>Workout days completed</span>
              <strong>
                {completedCount} / {totalWorkoutDays}
              </strong>
            </div>
            <div className="workout-programs-progress-track">
              <div
                className="workout-programs-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            className="workout-programs-planner-link"
            onClick={() => navigate("/training-planner")}
          >
            Open training planner
            <Play size={15} />
          </button>
        </section>
      )}

      <section className="workout-programs-library">
        <div className="workout-programs-section-heading">
          <div>
            <span className="workout-programs-eyebrow">
              PROGRAM LIBRARY
            </span>
            <h2>Choose your level</h2>
            <p>
              Start where you are. You can change your program whenever
              your training needs change.
            </p>
          </div>
          <span className="workout-programs-count">
            {filteredPrograms.length} programs
          </span>
        </div>

        <div className="workout-programs-filters">
          {levels.map((level) => (
            <button
              type="button"
              key={level}
              className={selectedLevel === level ? "active" : ""}
              onClick={() => setSelectedLevel(level)}
            >
              {level}
            </button>
          ))}
        </div>

        <div className="workout-programs-grid">
          {filteredPrograms.map((program) => {
            const isActive = activeProgram?.id === program.id;

            return (
              <article
                className={`workout-program-card ${getProgramColor(
                  program.level
                )}`}
                key={program.id}
              >
                <div className="workout-program-card-top">
                  <span className={`workout-program-level ${getProgramColor(program.level)}`}>
                    {program.level}
                  </span>
                  <div className="workout-program-card-icon">
                    <Dumbbell size={24} />
                  </div>
                </div>

                <h3>{program.title}</h3>
                <p className="workout-program-description">
                  {program.description}
                </p>

                <div className="workout-program-meta">
                  <span>
                    <Clock3 size={15} />
                    {program.duration}
                  </span>
                  <span>
                    <CalendarDays size={15} />
                    {program.daysPerWeek} days/week
                  </span>
                </div>

                <div className="workout-program-goal">
                  <Target size={16} />
                  <span>{program.goal}</span>
                </div>

                <div className="workout-program-card-actions">
                  <button
                    type="button"
                    className="workout-program-details-button"
                    onClick={() => {
                      setSelectedProgram(program);
                      setShowSchedule(true);
                    }}
                  >
                    View program
                  </button>

                  {isActive ? (
                    <span className="workout-program-selected">
                      <CheckCircle2 size={16} /> Selected
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="workout-program-select-button"
                      onClick={() => handleEnroll(program)}
                    >
                      Select plan
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selectedProgram && (
        <div
          className="workout-program-modal-backdrop"
          onClick={() => setSelectedProgram(null)}
          role="presentation"
        >
          <section
            className="workout-program-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="workout-program-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="workout-program-modal-header">
              <div>
                <span className={`workout-program-level ${getProgramColor(selectedProgram.level)}`}>
                  {selectedProgram.level}
                </span>
                <h2 id="workout-program-modal-title">
                  {selectedProgram.title}
                </h2>
                <p>{selectedProgram.description}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                aria-label="Close program details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="workout-program-modal-facts">
              <div>
                <Clock3 size={18} />
                <span>{selectedProgram.duration}</span>
              </div>
              <div>
                <CalendarDays size={18} />
                <span>{selectedProgram.daysPerWeek} days/week</span>
              </div>
              <div>
                <Dumbbell size={18} />
                <span>{selectedProgram.equipment}</span>
              </div>
            </div>

            <div className="workout-program-modal-goal">
              <strong>Program goal</strong>
              <p>{selectedProgram.goal}</p>
            </div>

            <button
              type="button"
              className="workout-program-schedule-toggle"
              onClick={() => setShowSchedule((current) => !current)}
            >
              <span>Weekly workout schedule</span>
              {showSchedule ? (
                <ChevronUp size={19} />
              ) : (
                <ChevronDown size={19} />
              )}
            </button>

            {showSchedule && (
              <div className="workout-program-schedule">
                {selectedProgram.schedule.map((day, index) => (
                  <article className="workout-program-day" key={`${day.day}-${index}`}>
                    <div className="workout-program-day-heading">
                      <div>
                        <span>{day.day}</span>
                        <h3>{day.title}</h3>
                        <p>{day.focus}</p>
                      </div>
                      {day.restDay ? (
                        <span className="workout-program-rest">Recovery</span>
                      ) : (
                        <span className="workout-program-exercise-count">
                          {day.exercises.length} exercises
                        </span>
                      )}
                    </div>

                    {!day.restDay && (
                      <div className="workout-program-exercises">
                        {day.exercises.map((exercise, exerciseIndex) => (
                          <div
                            className="workout-program-exercise"
                            key={`${exercise.name}-${exerciseIndex}`}
                          >
                            <div>
                              <strong>{exercise.name}</strong>
                              <span>
                                {exercise.sets} sets × {exercise.reps}
                              </span>
                            </div>
                            <small>Rest: {exercise.rest}</small>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}

            <div className="workout-program-modal-footer">
              <button
                type="button"
                className="workout-program-details-button"
                onClick={() => setSelectedProgram(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="workout-program-select-button"
                onClick={() => handleEnroll(selectedProgram)}
              >
                <CheckCircle2 size={17} />
                Select this program
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default WorkoutPrograms;
