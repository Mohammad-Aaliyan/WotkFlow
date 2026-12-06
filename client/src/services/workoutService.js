
import api from "./api";

const STORAGE_KEY = "wotkflow_workouts";
const HISTORY_KEY = "wotkflow_workout_history";
const PLAN_KEY = "wotkflow_training_plan";

export const exercises = [
  { id: "e1", name: "Push-ups", category: "Chest", equipment: "Bodyweight", difficulty: "Beginner", sets: 3, reps: 12 },
  { id: "e2", name: "Bench Press", category: "Chest", equipment: "Barbell", difficulty: "Intermediate", sets: 3, reps: 10 },
  { id: "e3", name: "Squats", category: "Legs", equipment: "Bodyweight", difficulty: "Beginner", sets: 3, reps: 15 },
  { id: "e4", name: "Deadlift", category: "Back", equipment: "Barbell", difficulty: "Advanced", sets: 3, reps: 8 },
  { id: "e5", name: "Plank", category: "Core", equipment: "Bodyweight", difficulty: "Beginner", sets: 3, reps: 30 },
  { id: "e6", name: "Shoulder Press", category: "Shoulders", equipment: "Dumbbells", difficulty: "Intermediate", sets: 3, reps: 10 },
  { id: "e7", name: "Bicep Curls", category: "Arms", equipment: "Dumbbells", difficulty: "Beginner", sets: 3, reps: 12 },
  { id: "e8", name: "Lunges", category: "Legs", equipment: "Bodyweight", difficulty: "Beginner", sets: 3, reps: 12 },
  { id: "e9", name: "Lat Pulldown", category: "Back", equipment: "Machine", difficulty: "Intermediate", sets: 3, reps: 10 },
  { id: "e10", name: "Mountain Climbers", category: "Cardio", equipment: "Bodyweight", difficulty: "Beginner", sets: 3, reps: 20 },
  { id: "e11", name: "Dumbbell Rows", category: "Back", equipment: "Dumbbells", difficulty: "Intermediate", sets: 3, reps: 12 },
  { id: "e12", name: "Calf Raises", category: "Legs", equipment: "Bodyweight", difficulty: "Beginner", sets: 3, reps: 15 }
];

const read = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const isMongoId = (value) =>
  typeof value === "string" && /^[a-f\d]{24}$/i.test(value);

const normalizeWorkout = (workout) => ({
  ...workout,
  id: workout.id || workout._id
});

const replaceLocalWorkout = (oldId, savedWorkout) => {
  const workouts = getWorkouts();
  const saved = normalizeWorkout(savedWorkout);

  const matches = (item) =>
    (oldId && (item.id === oldId || item._id === oldId)) ||
    item.id === saved.id ||
    item._id === saved._id;

  const exists = workouts.some(matches);

  const updated = exists
    ? workouts.map((item) => matches(item) ? saved : item)
    : [saved, ...workouts];

  write(STORAGE_KEY, updated);
  return saved;
};

export const getWorkouts = () => read(STORAGE_KEY);

export const getWorkout = (id) =>
  getWorkouts().find(
    (workout) => workout.id === id || workout._id === id
  );

export const saveWorkout = (workout) => {
  const workouts = getWorkouts();

  const updated = workout.id
    ? workouts.map((item) =>
        item.id === workout.id || item._id === workout.id
          ? workout
          : item
      )
    : [
        ...workouts,
        {
          ...workout,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString()
        }
      ];

  write(STORAGE_KEY, updated);
  return updated;
};

export const deleteWorkout = (id) => {
  const updated = getWorkouts().filter(
    (item) => item.id !== id && item._id !== id
  );

  write(STORAGE_KEY, updated);
  return updated;
};

export const getHistory = () => read(HISTORY_KEY);

export const saveSession = (session) => {
  const history = getHistory();

  const entry = {
    ...session,
    id: crypto.randomUUID(),
    completedAt: new Date().toISOString()
  };

  const updated = [entry, ...history];
  write(HISTORY_KEY, updated);

  return updated;
};

export const getTrainingPlan = () => read(PLAN_KEY, {});

export const saveTrainingPlan = (plan) => {
  write(PLAN_KEY, plan);
  return plan;
};

export const syncLocalWorkouts = async () => {
  const localWorkouts = getWorkouts();

  for (const workout of localWorkouts) {
    if (workout._id && isMongoId(workout._id)) continue;
    if (isMongoId(workout.id)) continue;

    const response = await api.post("/personal/workouts", {
      name: workout.name,
      description: workout.description || "",
      category: workout.category || "General",
      duration: Number(workout.duration) || 30,
      exercises: Array.isArray(workout.exercises)
        ? workout.exercises
        : []
    });

    replaceLocalWorkout(workout.id, response.data);
  }
};

export const getWorkoutsFromApi = async () => {
  await syncLocalWorkouts();

  const response = await api.get("/personal/workouts");
  const workouts = response.data.map(normalizeWorkout);

  write(STORAGE_KEY, workouts);
  return workouts;
};

export const getWorkoutFromApi = async (id) => {
  let requestedId = id;

  if (!isMongoId(requestedId)) {
    await syncLocalWorkouts();

    const migratedWorkout = getWorkout(id);

    if (!migratedWorkout) {
      throw new Error("Workout not found.");
    }

    requestedId = migratedWorkout._id || migratedWorkout.id;
  }

  const response = await api.get(`/personal/workouts/${requestedId}`);
  return normalizeWorkout(response.data);
};

export const saveWorkoutToApi = async (workout) => {
  let existingWorkout = null;
  let requestedId = workout._id || workout.id;

  if (requestedId && !isMongoId(requestedId)) {
    await syncLocalWorkouts();
    existingWorkout = getWorkout(requestedId);
    requestedId = existingWorkout?._id || existingWorkout?.id;
  }

  const payload = {
    name: workout.name,
    description: workout.description || "",
    category: workout.category || "General",
    duration: Number(workout.duration) || 30,
    exercises: Array.isArray(workout.exercises)
      ? workout.exercises
      : []
  };

  let response;

  if (requestedId && isMongoId(requestedId)) {
    try {
      response = await api.put(
        `/personal/workouts/${requestedId}`,
        payload
      );
    } catch (error) {
      if (error.response?.status !== 404) {
        throw error;
      }

      response = await api.post("/personal/workouts", payload);
    }
  } else {
    response = await api.post("/personal/workouts", payload);
  }

  return replaceLocalWorkout(
    existingWorkout?.id || workout.id || workout._id,
    response.data
  );
};

export const deleteWorkoutFromApi = async (id) => {
  let requestedId = id;

  if (!isMongoId(requestedId)) {
    await syncLocalWorkouts();

    const migratedWorkout = getWorkout(id);

    if (!migratedWorkout) {
      throw new Error("Workout not found.");
    }

    requestedId = migratedWorkout._id || migratedWorkout.id;
  }

  await api.delete(`/personal/workouts/${requestedId}`);
  return deleteWorkout(id);
};

export const saveSessionToApi = async (session) => {
  const response = await api.post("/personal/workout-history", {
    workoutId: isMongoId(session.workoutId) ? session.workoutId : null,
    workoutName: session.workoutName,
    duration: session.durationSeconds || session.duration || 0,
    durationSeconds: session.durationSeconds || 0,
    totalExercises: session.totalExercises || 0,
    completedExercises: session.completedExercises ?? 0,
    completionRate: session.completionRate || 0,
    caloriesBurned: session.caloriesBurned || 0,
    exercises: session.exercises || []
  });

  return response.data;
};

export const getHistoryFromApi = async () => {
  const response = await api.get("/personal/workout-history");

  return response.data.map((session) => ({
    ...session,
    id: session._id || session.id,
    durationSeconds: session.durationSeconds ?? session.duration ?? 0
  }));
};

export const getTrainingPlanFromApi = async () => {
  const response = await api.get("/personal/training-plan");
  return response.data.plan || {};
};

export const saveTrainingPlanToApi = async (plan) => {
  const response = await api.put("/personal/training-plan", { plan });
  write(PLAN_KEY, plan);
  return response.data.plan;
};

export const applyTrainingScheduleToApi = async (
  schedule,
  existingProgram = null
) => {
  const linkedDays = {};

  for (const workout of schedule.workouts) {
    const existingWorkoutId =
      existingProgram?.days?.[workout.day]?.workoutId || null;

    const savedWorkout = await saveWorkoutToApi({
      ...(existingWorkoutId
        ? { _id: existingWorkoutId, id: existingWorkoutId }
        : {}),
      name: workout.title,
      description: workout.description,
      category: workout.category,
      duration: workout.duration,
      exercises: workout.exercises
    });

    linkedDays[workout.day] = {
      workoutId: savedWorkout._id || savedWorkout.id,
      title: workout.title,
      duration: workout.duration,
      focus: workout.focus
    };
  }

  return {
    templateId: schedule.id,
    name: schedule.name,
    level: schedule.level,
    frequency: schedule.frequency,
    days: linkedDays,
    appliedAt: new Date().toISOString()
  };
};
