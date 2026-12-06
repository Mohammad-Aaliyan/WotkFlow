
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Dumbbell,
  Clock3,
  Sparkles,
  Check,
  Play,
  X,
  RotateCcw
} from "lucide-react";

import {
  getTrainingPlanFromApi,
  saveTrainingPlanToApi,
  applyTrainingScheduleToApi
} from "../services/workoutService";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const activities = [
  "Rest day",
  "Upper body",
  "Lower body",
  "Full body",
  "Cardio",
  "Core",
  "Flexibility",
  "Recovery"
];

const exercise = (
  name,
  category,
  equipment,
  sets,
  reps,
  restSeconds,
  instructions,
  muscleGroups = [],
  duration = 0
) => ({
  name,
  category,
  equipment,
  difficulty: "Beginner",
  sets,
  reps,
  duration,
  restSeconds,
  instructions,
  muscleGroups,
  isCustom: false
});

const trainingSchedules = [
  {
    id: "beginner-full-body",
    name: "Beginner Full Body",
    level: "Beginner",
    frequency: "3 days per week",
    duration: "30–40 minutes",
    equipment: "Bodyweight",
    description:
      "Learn the basic movement patterns and develop a consistent strength-training routine.",
    focus: "Build consistency and learn basic movements",
    schedule: {
      Monday: "Full body",
      Tuesday: "Rest day",
      Wednesday: "Full body",
      Thursday: "Rest day",
      Friday: "Full body",
      Saturday: "Recovery",
      Sunday: "Rest day"
    },
    workouts: [
      {
        day: "Monday",
        title: "Full Body A",
        category: "Full Body",
        duration: 35,
        focus: "Foundational strength",
        description: "A beginner-friendly full-body strength session.",
        exercises: [
          exercise("Bodyweight Squats", "Legs", "Bodyweight", 3, 12, 60, "Stand with feet about shoulder-width apart. Lower with control, then stand up through your feet.", ["Quadriceps", "Glutes"]),
          exercise("Wall Push-ups", "Chest", "Bodyweight", 3, 10, 60, "Place your hands on a wall. Bend your elbows to bring your chest closer, then push away.", ["Chest", "Triceps"]),
          exercise("Glute Bridges", "Glutes", "Bodyweight", 3, 12, 45, "Lie on your back with knees bent. Lift your hips, squeeze your glutes, then lower slowly.", ["Glutes", "Hamstrings"]),
          exercise("Bird Dogs", "Core", "Bodyweight", 2, 10, 45, "On hands and knees, extend the opposite arm and leg. Keep your hips steady.", ["Core", "Back"]),
          exercise("Plank", "Core", "Bodyweight", 2, 0, 45, "Keep your body in a straight line and brace your core. Hold for 20 seconds.", ["Core"], 20)
        ]
      },
      {
        day: "Wednesday",
        title: "Full Body B",
        category: "Full Body",
        duration: 35,
        focus: "Movement control",
        description: "Practice controlled movements and improve full-body coordination.",
        exercises: [
          exercise("Reverse Lunges", "Legs", "Bodyweight", 3, 8, 60, "Step one foot backward, lower both knees carefully, then return to standing. Alternate sides.", ["Quadriceps", "Glutes"]),
          exercise("Incline Push-ups", "Chest", "Bench or sturdy surface", 3, 8, 60, "Place your hands on a stable elevated surface. Lower your chest and push back up.", ["Chest", "Triceps"]),
          exercise("Dead Bugs", "Core", "Bodyweight", 3, 10, 45, "Lie on your back. Slowly extend the opposite arm and leg while keeping your lower back controlled.", ["Core"]),
          exercise("Calf Raises", "Legs", "Bodyweight", 3, 15, 45, "Rise onto your toes, pause briefly, and lower your heels slowly.", ["Calves"]),
          exercise("Glute Bridges", "Glutes", "Bodyweight", 2, 12, 45, "Lift your hips while keeping your feet flat and your core engaged.", ["Glutes"])
        ]
      },
      {
        day: "Friday",
        title: "Full Body C",
        category: "Full Body",
        duration: 35,
        focus: "Balanced strength",
        description: "Finish the training week with a balanced set of basic exercises.",
        exercises: [
          exercise("Bodyweight Squats", "Legs", "Bodyweight", 3, 12, 60, "Lower your hips with control and keep your knees aligned with your feet.", ["Quadriceps", "Glutes"]),
          exercise("Hip Hinges", "Glutes", "Bodyweight", 3, 12, 45, "Push your hips backward with a slight knee bend. Keep your back neutral and stand tall.", ["Glutes", "Hamstrings"]),
          exercise("Wall Push-ups", "Chest", "Bodyweight", 3, 10, 60, "Keep your body straight as you bend and extend your elbows.", ["Chest", "Triceps"]),
          exercise("Bird Dogs", "Core", "Bodyweight", 2, 10, 45, "Extend opposite limbs without rotating your hips.", ["Core", "Back"]),
          exercise("Plank", "Core", "Bodyweight", 2, 0, 45, "Brace your abdomen and hold a steady position for 20 seconds.", ["Core"], 20)
        ]
      }
    ]
  },
  {
    id: "beginner-upper-lower",
    name: "Beginner Upper & Lower",
    level: "Beginner",
    frequency: "4 days per week",
    duration: "35–45 minutes",
    equipment: "Dumbbells or gym equipment",
    description:
      "Train upper and lower body on separate days with recovery time between sessions.",
    focus: "Develop balanced strength",
    schedule: {
      Monday: "Upper body",
      Tuesday: "Lower body",
      Wednesday: "Rest day",
      Thursday: "Upper body",
      Friday: "Rest day",
      Saturday: "Lower body",
      Sunday: "Rest day"
    },
    workouts: [
      {
        day: "Monday",
        title: "Upper Body A",
        category: "Upper Body",
        duration: 40,
        focus: "Chest, back and shoulders",
        description: "An introductory upper-body workout.",
        exercises: [
          exercise("Dumbbell Chest Press", "Chest", "Dumbbells and bench", 3, 10, 75, "Lower the dumbbells towards your chest, then press upward without locking your elbows.", ["Chest", "Triceps"]),
          exercise("Dumbbell Rows", "Back", "Dumbbells", 3, 10, 60, "Hinge forward with a neutral back. Pull the dumbbells towards your hips.", ["Back", "Biceps"]),
          exercise("Shoulder Press", "Shoulders", "Dumbbells", 2, 10, 60, "Press the dumbbells overhead with control. Avoid arching your lower back.", ["Shoulders", "Triceps"]),
          exercise("Bicep Curls", "Arms", "Dumbbells", 2, 12, 45, "Keep your elbows close to your sides and curl the weights without swinging.", ["Biceps"]),
          exercise("Tricep Extensions", "Arms", "Dumbbell", 2, 10, 45, "Keep your upper arms stable while extending your elbows.", ["Triceps"])
        ]
      },
      {
        day: "Tuesday",
        title: "Lower Body A",
        category: "Lower Body",
        duration: 40,
        focus: "Legs and glutes",
        description: "Build lower-body strength with controlled basic exercises.",
        exercises: [
          exercise("Goblet Squats", "Legs", "Dumbbell", 3, 10, 75, "Hold one dumbbell close to your chest. Squat with control and stand tall.", ["Quadriceps", "Glutes"]),
          exercise("Glute Bridges", "Glutes", "Bodyweight", 3, 12, 45, "Lift your hips and squeeze your glutes at the top.", ["Glutes"]),
          exercise("Reverse Lunges", "Legs", "Bodyweight", 2, 10, 60, "Step backward and lower with control. Alternate legs.", ["Quadriceps", "Glutes"]),
          exercise("Calf Raises", "Legs", "Bodyweight", 3, 15, 45, "Rise onto your toes and lower slowly.", ["Calves"]),
          exercise("Wall Sit", "Legs", "Wall", 2, 0, 45, "Slide down a wall into a comfortable seated position and hold for 20 seconds.", ["Quadriceps"], 20)
        ]
      },
      {
        day: "Thursday",
        title: "Upper Body B",
        category: "Upper Body",
        duration: 40,
        focus: "Upper-body balance",
        description: "Train pushing and pulling movements with moderate volume.",
        exercises: [
          exercise("Incline Dumbbell Press", "Chest", "Dumbbells and incline bench", 3, 10, 75, "Press the dumbbells upward from an inclined bench with steady control.", ["Chest", "Triceps"]),
          exercise("Lat Pulldown", "Back", "Cable machine", 3, 10, 60, "Pull the bar towards your upper chest. Avoid leaning excessively backward.", ["Back", "Biceps"]),
          exercise("Lateral Raises", "Shoulders", "Dumbbells", 2, 12, 45, "Raise your arms out to the sides with slightly bent elbows.", ["Shoulders"]),
          exercise("Hammer Curls", "Arms", "Dumbbells", 2, 12, 45, "Keep your palms facing inward as you curl the dumbbells.", ["Biceps", "Forearms"]),
          exercise("Tricep Extensions", "Arms", "Dumbbell", 2, 10, 45, "Extend your elbows while keeping your upper arms steady.", ["Triceps"])
        ]
      },
      {
        day: "Saturday",
        title: "Lower Body B",
        category: "Lower Body",
        duration: 40,
        focus: "Lower-body stability",
        description: "Improve leg strength and single-leg control.",
        exercises: [
          exercise("Leg Press", "Legs", "Leg press machine", 3, 10, 75, "Lower the platform only as far as comfortable, then press without locking your knees.", ["Quadriceps", "Glutes"]),
          exercise("Romanian Deadlifts", "Legs", "Dumbbells", 3, 10, 75, "Push your hips backward while keeping the weights close to your legs.", ["Hamstrings", "Glutes"]),
          exercise("Step-ups", "Legs", "Stable step", 2, 10, 60, "Step onto a stable platform and drive through the front foot.", ["Quadriceps", "Glutes"]),
          exercise("Calf Raises", "Legs", "Bodyweight", 3, 15, 45, "Rise onto your toes, pause, and lower slowly.", ["Calves"])
        ]
      }
    ]
  },
  {
    id: "beginner-cardio-strength",
    name: "Beginner Cardio & Strength",
    level: "Beginner",
    frequency: "3 days per week",
    duration: "25–40 minutes",
    equipment: "No equipment required",
    description:
      "Combine manageable cardio with basic strength and mobility sessions.",
    focus: "Improve general fitness and endurance",
    schedule: {
      Monday: "Full body",
      Tuesday: "Rest day",
      Wednesday: "Cardio",
      Thursday: "Rest day",
      Friday: "Full body",
      Saturday: "Flexibility",
      Sunday: "Rest day"
    },
    workouts: [
      {
        day: "Monday",
        title: "Strength Basics",
        category: "Full Body",
        duration: 30,
        focus: "Foundational strength",
        description: "A simple strength circuit for general fitness.",
        exercises: [
          exercise("Bodyweight Squats", "Legs", "Bodyweight", 2, 12, 60, "Squat to a comfortable depth and stand up steadily.", ["Quadriceps", "Glutes"]),
          exercise("Wall Push-ups", "Chest", "Bodyweight", 2, 10, 45, "Keep your body straight and push away from the wall.", ["Chest", "Triceps"]),
          exercise("Glute Bridges", "Glutes", "Bodyweight", 2, 12, 45, "Lift your hips while keeping your feet planted.", ["Glutes"]),
          exercise("Bird Dogs", "Core", "Bodyweight", 2, 10, 45, "Extend opposite arm and leg while keeping your torso steady.", ["Core", "Back"]),
          exercise("Marching in Place", "Cardio", "Bodyweight", 2, 0, 45, "March at a comfortable pace for one minute.", ["Legs"], 60)
        ]
      },
      {
        day: "Wednesday",
        title: "Low-impact Cardio",
        category: "Cardio",
        duration: 30,
        focus: "Cardiovascular endurance",
        description: "A low-impact cardio session that can be adjusted to your fitness level.",
        exercises: [
          exercise("Brisk Walking", "Cardio", "None", 1, 0, 30, "Walk at a pace that raises your breathing while still allowing conversation.", ["Legs"], 600),
          exercise("Marching in Place", "Cardio", "None", 3, 0, 30, "March steadily, lifting your knees comfortably.", ["Legs"], 60),
          exercise("Step Touches", "Cardio", "None", 2, 0, 30, "Step side to side with a comfortable rhythm.", ["Legs"], 60),
          exercise("Standing Knee Raises", "Cardio", "None", 2, 12, 30, "Raise one knee at a time while keeping your balance.", ["Core", "Legs"])
        ]
      },
      {
        day: "Friday",
        title: "Full Body Fitness",
        category: "Full Body",
        duration: 35,
        focus: "Strength and coordination",
        description: "A second full-body session with different movements.",
        exercises: [
          exercise("Step-ups", "Legs", "Stable step", 2, 10, 60, "Use a stable low step and move with control.", ["Quadriceps", "Glutes"]),
          exercise("Incline Push-ups", "Chest", "Stable surface", 2, 8, 60, "Keep your body aligned and lower your chest towards the surface.", ["Chest", "Triceps"]),
          exercise("Dead Bugs", "Core", "Bodyweight", 2, 10, 45, "Move opposite arm and leg slowly while keeping your back controlled.", ["Core"]),
          exercise("Calf Raises", "Legs", "Bodyweight", 2, 15, 45, "Lift your heels and lower them slowly.", ["Calves"]),
          exercise("Marching in Place", "Cardio", "Bodyweight", 2, 0, 30, "March steadily for one minute.", ["Legs"], 60)
        ]
      }
    ]
  },
  {
    id: "intermediate-strength",
    name: "Intermediate Strength Builder",
    level: "Intermediate",
    frequency: "4 days per week",
    duration: "45–60 minutes",
    equipment: "Gym equipment and weights",
    description:
      "A structured upper and lower body split for people familiar with resistance training.",
    focus: "Build strength and improve training consistency",
    schedule: {
      Monday: "Upper body",
      Tuesday: "Lower body",
      Wednesday: "Recovery",
      Thursday: "Upper body",
      Friday: "Rest day",
      Saturday: "Lower body",
      Sunday: "Rest day"
    },
    workouts: [
      {
        day: "Monday",
        title: "Upper Strength A",
        category: "Upper Body",
        duration: 55,
        focus: "Compound upper-body strength",
        description: "A moderate-volume upper-body strength session.",
        exercises: [
          exercise("Bench Press", "Chest", "Barbell and bench", 4, 8, 120, "Lower the bar under control to your chest and press upward with stable positioning.", ["Chest", "Triceps"]),
          exercise("Bent-over Rows", "Back", "Barbell", 4, 8, 90, "Hinge at the hips and pull the bar towards your lower torso.", ["Back", "Biceps"]),
          exercise("Shoulder Press", "Shoulders", "Dumbbells", 3, 10, 75, "Press overhead while keeping your ribs and lower back controlled.", ["Shoulders", "Triceps"]),
          exercise("Lat Pulldown", "Back", "Cable machine", 3, 10, 75, "Pull the bar towards your upper chest without swinging.", ["Back", "Biceps"]),
          exercise("Bicep Curls", "Arms", "Dumbbells", 3, 12, 45, "Keep elbows close to your body and avoid swinging.", ["Biceps"])
        ]
      },
      {
        day: "Tuesday",
        title: "Lower Strength A",
        category: "Lower Body",
        duration: 55,
        focus: "Squat and hinge strength",
        description: "A lower-body session focused on controlled compound movements.",
        exercises: [
          exercise("Barbell Squats", "Legs", "Barbell and rack", 4, 8, 120, "Brace your core, squat to a controlled depth, and drive upward through your feet.", ["Quadriceps", "Glutes"]),
          exercise("Romanian Deadlifts", "Legs", "Barbell", 3, 10, 90, "Hinge at the hips with a neutral back and keep the bar close to your legs.", ["Hamstrings", "Glutes"]),
          exercise("Walking Lunges", "Legs", "Dumbbells", 3, 10, 75, "Take controlled steps and lower your back knee towards the floor.", ["Quadriceps", "Glutes"]),
          exercise("Calf Raises", "Legs", "Machine", 3, 15, 45, "Move through a comfortable range and pause at the top.", ["Calves"])
        ]
      },
      {
        day: "Thursday",
        title: "Upper Strength B",
        category: "Upper Body",
        duration: 55,
        focus: "Upper-body volume",
        description: "A second upper-body session with different movement angles.",
        exercises: [
          exercise("Incline Bench Press", "Chest", "Barbell and incline bench", 3, 8, 120, "Lower the bar towards your upper chest and press with control.", ["Chest", "Triceps"]),
          exercise("Pull-ups", "Back", "Pull-up bar", 3, 6, 90, "Pull your chest towards the bar without swinging. Use assistance if needed.", ["Back", "Biceps"]),
          exercise("Dumbbell Rows", "Back", "Dumbbells", 3, 10, 75, "Support your body and pull the dumbbell towards your hip.", ["Back", "Biceps"]),
          exercise("Lateral Raises", "Shoulders", "Dumbbells", 3, 12, 45, "Raise the dumbbells out to the sides without using momentum.", ["Shoulders"]),
          exercise("Tricep Extensions", "Arms", "Cable machine", 3, 12, 45, "Extend your elbows while keeping your upper arms stable.", ["Triceps"])
        ]
      },
      {
        day: "Saturday",
        title: "Lower Strength B",
        category: "Lower Body",
        duration: 55,
        focus: "Posterior chain and leg strength",
        description: "A second lower-body session with controlled strength work.",
        exercises: [
          exercise("Deadlifts", "Back", "Barbell", 3, 6, 150, "Set your stance, brace your core, and lift by extending your hips and knees together.", ["Back", "Glutes", "Hamstrings"]),
          exercise("Leg Press", "Legs", "Leg press machine", 3, 10, 90, "Lower the platform under control and press without locking your knees.", ["Quadriceps", "Glutes"]),
          exercise("Bulgarian Split Squats", "Legs", "Dumbbells", 3, 8, 75, "Place your rear foot on a stable bench and lower with control.", ["Quadriceps", "Glutes"]),
          exercise("Hamstring Curls", "Legs", "Machine", 3, 12, 60, "Curl the pad smoothly and return slowly.", ["Hamstrings"]),
          exercise("Calf Raises", "Legs", "Machine", 3, 15, 45, "Rise onto your toes and lower slowly.", ["Calves"])
        ]
      }
    ]
  }
];

const createDefaultPlan = () => ({
  ...Object.fromEntries(days.map((day) => [day, "Rest day"])),
  _program: null
});

const TrainingPlanner = () => {
  const [plan, setPlan] = useState(createDefaultPlan);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [activeSchedule, setActiveSchedule] = useState("");

  useEffect(() => {
    let active = true;

    const loadPlan = async () => {
      try {
        setLoading(true);
        setError("");

        const saved = await getTrainingPlanFromApi();

        if (!active) return;

        const savedPlan =
          saved && typeof saved === "object" ? saved : {};

        const normalizedPlan = {
          ...Object.fromEntries(
            days.map((day) => [
              day,
              activities.includes(savedPlan[day])
                ? savedPlan[day]
                : "Rest day"
            ])
          ),
          _program: savedPlan._program || null
        };

        setPlan(normalizedPlan);
        setActiveSchedule(savedPlan._program?.templateId || "");
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load your training plan."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPlan();

    return () => {
      active = false;
    };
  }, []);

  const handleActivityChange = (day, activity) => {
    setPlan((current) => ({
      ...current,
      [day]: activity,
      _program: current._program
        ? {
            ...current._program,
            days: {
              ...current._program.days,
              [day]: null
            }
          }
        : null
    }));

    setActiveSchedule("");
    setMessage("");
    setError("");
  };

  const handleApplySchedule = async (schedule) => {
    if (saving) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const program = await applyTrainingScheduleToApi(
        schedule,
        plan._program
      );

      const updatedPlan = {
        ...schedule.schedule,
        _program: program
      };

      await saveTrainingPlanToApi(updatedPlan);

      setPlan(updatedPlan);
      setActiveSchedule(schedule.id);
      setSelectedSchedule(null);
      setMessage(
        `${schedule.name} has been added. Your workouts are ready to start.`
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to create this training schedule."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (saving || loading) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await saveTrainingPlanToApi(plan);
      setMessage("Your weekly training plan has been saved.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save your training plan."
      );
    } finally {
      setSaving(false);
    }
  };

  const trainingDays = days.filter(
    (day) =>
      plan[day] !== "Rest day" &&
      plan[day] !== "Recovery"
  ).length;

  const recoveryDays = days.length - trainingDays;

  const linkedWorkout = (day) =>
    plan._program?.days?.[day] || null;

  return (
    <div className="workout-page">
      <div className="page-heading-row">
        <div>
          <span className="section-label">WEEKLY SCHEDULE</span>
          <h1>Training Planner</h1>
          <p>
            Choose a complete training program with exercises
            already prepared for every workout day.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={handleSave}
          disabled={loading || saving}
        >
          {saving ? (
            <RefreshCw className="spin" size={17} />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Saving..." : "Save plan"}
        </button>
      </div>

      <div className="planner-intro">
        <CalendarDays size={24} />
        <div>
          <strong>Your workouts, already planned</strong>
          <p>
            Select a program to automatically create your
            exercises and save them to your account.
          </p>
        </div>
      </div>

      {!loading && (
        <div className="planner-summary">
          <div>
            <span>Training days</span>
            <strong>{trainingDays}</strong>
          </div>
          <div>
            <span>Recovery and rest days</span>
            <strong>{recoveryDays}</strong>
          </div>
        </div>
      )}

      {error && (
        <div className="form-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {message && (
        <div className="planner-success">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      <section className="schedule-library">
        <div className="schedule-library-heading">
          <div>
            <span className="section-label">TRAINING LIBRARY</span>
            <h2>Choose a training schedule</h2>
            <p>
              Each program includes complete workout sessions,
              not just activity labels.
            </p>
          </div>
          <Sparkles size={24} />
        </div>

        <div className="schedule-library-grid">
          {trainingSchedules.map((schedule) => (
            <article
              className={`schedule-template ${
                activeSchedule === schedule.id ? "selected" : ""
              }`}
              key={schedule.id}
            >
              <div className="schedule-template-top">
                <div className="schedule-template-icon">
                  <Dumbbell size={21} />
                </div>

                {activeSchedule === schedule.id && (
                  <span className="schedule-selected-label">
                    <Check size={13} />
                    Applied
                  </span>
                )}
              </div>

              <span
                className={`schedule-level ${
                  schedule.level === "Intermediate"
                    ? "intermediate"
                    : "beginner"
                }`}
              >
                {schedule.level}
              </span>

              <h3>{schedule.name}</h3>

              <p className="schedule-description">
                {schedule.description}
              </p>

              <div className="schedule-information">
                <div>
                  <CalendarDays size={15} />
                  <span>{schedule.frequency}</span>
                </div>
                <div>
                  <Clock3 size={15} />
                  <span>{schedule.duration}</span>
                </div>
                <div>
                  <Dumbbell size={15} />
                  <span>{schedule.equipment}</span>
                </div>
              </div>

              <div className="schedule-focus">
                <span>MAIN FOCUS</span>
                <p>{schedule.focus}</p>
              </div>

              <button
                className={
                  activeSchedule === schedule.id
                    ? "schedule-preview-button applied"
                    : "schedule-preview-button"
                }
                onClick={() => setSelectedSchedule(schedule)}
                disabled={loading || saving}
              >
                View full program
              </button>
            </article>
          ))}
        </div>
      </section>

      {selectedSchedule && (
        <div className="schedule-modal-overlay">
          <div
            className="schedule-modal schedule-modal-large"
            role="dialog"
            aria-modal="true"
            aria-labelledby="schedule-modal-title"
          >
            <div className="schedule-modal-heading">
              <div>
                <span className="section-label">
                  {selectedSchedule.level.toUpperCase()} PROGRAM
                </span>
                <h2 id="schedule-modal-title">
                  {selectedSchedule.name}
                </h2>
                <p>{selectedSchedule.description}</p>
              </div>

              <button
                className="schedule-modal-close"
                onClick={() => setSelectedSchedule(null)}
                aria-label="Close schedule preview"
              >
                <X size={20} />
              </button>
            </div>

            <div className="schedule-modal-stats">
              <div>
                <CalendarDays size={18} />
                <span>{selectedSchedule.frequency}</span>
              </div>
              <div>
                <Clock3 size={18} />
                <span>{selectedSchedule.duration}</span>
              </div>
            </div>

            <div className="schedule-modal-workouts">
              {days.map((day) => {
                const workout = selectedSchedule.workouts.find(
                  (item) => item.day === day
                );

                return (
                  <section
                    className="schedule-preview-day"
                    key={day}
                  >
                    <div className="schedule-preview-day-heading">
                      <span>{day}</span>
                      {workout ? (
                        <span className="schedule-day-active">
                          {workout.duration} min
                        </span>
                      ) : (
                        <span className="schedule-day-rest">
                          {selectedSchedule.schedule[day]}
                        </span>
                      )}
                    </div>

                    {workout ? (
                      <>
                        <h3>{workout.title}</h3>
                        <p className="schedule-preview-focus">
                          {workout.focus}
                        </p>

                        <div className="schedule-preview-exercises">
                          {workout.exercises.map((item, index) => (
                            <div
                              className="schedule-preview-exercise"
                              key={`${item.name}-${index}`}
                            >
                              <div>
                                <strong>{item.name}</strong>
                                <span>
                                  {item.equipment} · Rest {item.restSeconds}s
                                </span>
                                <p>{item.instructions}</p>
                              </div>

                              <span className="schedule-exercise-dose">
                                {item.sets} ×{" "}
                                {item.duration
                                  ? `${item.duration}s`
                                  : item.reps}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="schedule-rest-description">
                        Take time to recover. Keep activity light
                        and comfortable if you wish.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>

            <div className="schedule-modal-note">
              <strong>Training guidance</strong>
              <p>
                Start with manageable resistance and controlled
                technique. The listed sets and repetitions are
                starting prescriptions, not targets you must
                force yourself to complete. Stop if you feel pain.
              </p>
            </div>

            <div className="schedule-modal-actions">
              <button
                className="schedule-cancel-button"
                onClick={() => setSelectedSchedule(null)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="primary-button"
                onClick={() => handleApplySchedule(selectedSchedule)}
                disabled={saving}
              >
                {saving ? (
                  <RefreshCw className="spin" size={17} />
                ) : (
                  <Check size={17} />
                )}
                {saving ? "Creating workouts..." : "Use this program"}
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="planner-week-section">
        <div className="planner-section-heading">
          <div>
            <span className="section-label">YOUR ROUTINE</span>
            <h2>Weekly workout schedule</h2>
            <p>
              Open a scheduled workout to start its exercises.
              You can also change individual days.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="workout-empty">
            <RefreshCw className="spin" size={25} />
            <p>Loading your weekly plan...</p>
          </div>
        ) : (
          <div className="planner-grid">
            {days.map((day) => {
              const workout = linkedWorkout(day);

              return (
                <article className="planner-day" key={day}>
                  <span>{day}</span>

                  <select
                    value={plan[day]}
                    onChange={(event) =>
                      handleActivityChange(day, event.target.value)
                    }
                    disabled={saving}
                  >
                    {activities.map((activity) => (
                      <option key={activity} value={activity}>
                        {activity}
                      </option>
                    ))}
                  </select>

                  {workout?.workoutId && (
                    <div className="planner-day-workout">
                      <strong>{workout.title}</strong>
                      <span>{workout.duration} minutes</span>

                      <Link
                        to={`/workouts/${workout.workoutId}/start`}
                        className="planner-start-link"
                      >
                        <Play size={15} />
                        Start workout
                      </Link>

                      <Link
                        to={`/workouts/${workout.workoutId}`}
                        className="planner-view-link"
                      >
                        View exercises
                      </Link>
                    </div>
                  )}

                  {!workout && plan[day] === "Rest day" && (
                    <div className="planner-day-rest">
                      <RotateCcw size={16} />
                      <span>Recovery day</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {!loading && (
        <div className="planner-footer">
          <p>
            Your changes are saved to your account when you select
            <strong> Save plan</strong>.
          </p>
        </div>
      )}
    </div>
  );
};

export default TrainingPlanner;
