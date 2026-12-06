
const PROGRAM_KEY = "wotkflow_active_program";

export const workoutPrograms = [
  {
    id: "beginner-full-body",
    title: "Full Body Foundations",
    level: "Beginner",
    goal: "Build strength and learn proper exercise technique",
    duration: "4 weeks",
    daysPerWeek: 3,
    equipment: "Dumbbells, exercise mat",
    description:
      "A balanced introduction to strength training with recovery days between sessions.",
    schedule: [
      {
        day: "Monday",
        title: "Full Body A",
        focus: "Basic strength",
        exercises: [
          { name: "Bodyweight Squats", sets: 3, reps: "10", rest: "60 sec" },
          { name: "Incline Push-ups", sets: 3, reps: "8", rest: "60 sec" },
          { name: "Dumbbell Rows", sets: 3, reps: "10 each side", rest: "60 sec" },
          { name: "Glute Bridges", sets: 3, reps: "12", rest: "45 sec" },
          { name: "Plank", sets: 2, reps: "20 sec", rest: "45 sec" },
        ],
      },
      {
        day: "Tuesday",
        restDay: true,
        title: "Recovery",
        focus: "Rest or gentle walking",
        exercises: [],
      },
      {
        day: "Wednesday",
        title: "Full Body B",
        focus: "Movement control",
        exercises: [
          { name: "Reverse Lunges", sets: 3, reps: "8 each side", rest: "60 sec" },
          { name: "Knee Push-ups", sets: 3, reps: "8", rest: "60 sec" },
          { name: "Dumbbell Shoulder Press", sets: 2, reps: "10", rest: "60 sec" },
          { name: "Bird Dogs", sets: 2, reps: "10 each side", rest: "45 sec" },
          { name: "Dead Bug", sets: 2, reps: "10", rest: "45 sec" },
        ],
      },
      {
        day: "Thursday",
        restDay: true,
        title: "Recovery",
        focus: "Rest or mobility",
        exercises: [],
      },
      {
        day: "Friday",
        title: "Full Body C",
        focus: "Foundational strength",
        exercises: [
          { name: "Goblet Squats", sets: 3, reps: "10", rest: "60 sec" },
          { name: "Dumbbell Floor Press", sets: 3, reps: "10", rest: "60 sec" },
          { name: "Dumbbell Romanian Deadlift", sets: 3, reps: "10", rest: "60 sec" },
          { name: "Standing Calf Raises", sets: 2, reps: "15", rest: "45 sec" },
          { name: "Plank", sets: 2, reps: "20 sec", rest: "45 sec" },
        ],
      },
      {
        day: "Saturday",
        restDay: true,
        title: "Optional Activity",
        focus: "Easy walk or cycling",
        exercises: [],
      },
      {
        day: "Sunday",
        restDay: true,
        title: "Rest Day",
        focus: "Recovery",
        exercises: [],
      },
    ],
  },
  {
    id: "beginner-home-fitness",
    title: "Home Fitness Starter",
    level: "Beginner",
    goal: "Build consistency with bodyweight training",
    duration: "4 weeks",
    daysPerWeek: 3,
    equipment: "Exercise mat, sturdy chair",
    description:
      "A beginner-friendly home routine that requires very little equipment.",
    schedule: [
      {
        day: "Monday",
        title: "Home Strength A",
        focus: "Lower body and core",
        exercises: [
          { name: "Chair Squats", sets: 3, reps: "12", rest: "60 sec" },
          { name: "Glute Bridges", sets: 3, reps: "12", rest: "45 sec" },
          { name: "Standing Calf Raises", sets: 3, reps: "15", rest: "45 sec" },
          { name: "Bird Dogs", sets: 2, reps: "10 each side", rest: "45 sec" },
        ],
      },
      {
        day: "Tuesday",
        restDay: true,
        title: "Recovery",
        focus: "Gentle walking",
        exercises: [],
      },
      {
        day: "Wednesday",
        title: "Home Strength B",
        focus: "Upper body and core",
        exercises: [
          { name: "Wall Push-ups", sets: 3, reps: "10", rest: "45 sec" },
          { name: "Incline Push-ups", sets: 2, reps: "8", rest: "60 sec" },
          { name: "Superman Hold", sets: 2, reps: "15 sec", rest: "45 sec" },
          { name: "Dead Bug", sets: 2, reps: "10 each side", rest: "45 sec" },
        ],
      },
      {
        day: "Thursday",
        restDay: true,
        title: "Recovery",
        focus: "Rest and mobility",
        exercises: [],
      },
      {
        day: "Friday",
        title: "Home Conditioning",
        focus: "Full body movement",
        exercises: [
          { name: "March in Place", sets: 3, reps: "45 sec", rest: "45 sec" },
          { name: "Bodyweight Squats", sets: 2, reps: "10", rest: "60 sec" },
          { name: "Standing Knee Raises", sets: 2, reps: "12 each side", rest: "45 sec" },
          { name: "Wall Push-ups", sets: 2, reps: "10", rest: "45 sec" },
        ],
      },
      {
        day: "Saturday",
        restDay: true,
        title: "Optional Walk",
        focus: "Easy activity",
        exercises: [],
      },
      {
        day: "Sunday",
        restDay: true,
        title: "Rest Day",
        focus: "Recovery",
        exercises: [],
      },
    ],
  },
  {
    id: "apprentice-upper-lower",
    title: "Upper & Lower Builder",
    level: "Apprentice",
    goal: "Develop balanced strength and training consistency",
    duration: "6 weeks",
    daysPerWeek: 4,
    equipment: "Dumbbells, bench, gym machines",
    description:
      "A structured upper and lower body split for people comfortable with basic movements.",
    schedule: [
      {
        day: "Monday",
        title: "Upper Body A",
        focus: "Chest, back and shoulders",
        exercises: [
          { name: "Dumbbell Bench Press", sets: 3, reps: "8-10", rest: "90 sec" },
          { name: "Lat Pulldown", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Seated Cable Row", sets: 3, reps: "10", rest: "75 sec" },
          { name: "Dumbbell Shoulder Press", sets: 3, reps: "10", rest: "75 sec" },
          { name: "Triceps Pushdown", sets: 2, reps: "12", rest: "60 sec" },
        ],
      },
      {
        day: "Tuesday",
        title: "Lower Body A",
        focus: "Quads, hamstrings and glutes",
        exercises: [
          { name: "Goblet Squat", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Romanian Deadlift", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Leg Press", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Leg Curl", sets: 2, reps: "12", rest: "60 sec" },
          { name: "Calf Raises", sets: 3, reps: "15", rest: "45 sec" },
        ],
      },
      {
        day: "Wednesday",
        restDay: true,
        title: "Recovery",
        focus: "Rest or light cardio",
        exercises: [],
      },
      {
        day: "Thursday",
        title: "Upper Body B",
        focus: "Back, chest and arms",
        exercises: [
          { name: "Incline Dumbbell Press", sets: 3, reps: "10", rest: "90 sec" },
          { name: "One-arm Dumbbell Row", sets: 3, reps: "10 each side", rest: "75 sec" },
          { name: "Lateral Raises", sets: 3, reps: "12", rest: "60 sec" },
          { name: "Dumbbell Biceps Curl", sets: 3, reps: "12", rest: "60 sec" },
          { name: "Face Pulls", sets: 2, reps: "15", rest: "60 sec" },
        ],
      },
      {
        day: "Friday",
        restDay: true,
        title: "Recovery",
        focus: "Rest and mobility",
        exercises: [],
      },
      {
        day: "Saturday",
        title: "Lower Body B",
        focus: "Posterior chain and stability",
        exercises: [
          { name: "Dumbbell Deadlift", sets: 3, reps: "8", rest: "90 sec" },
          { name: "Reverse Lunges", sets: 3, reps: "10 each side", rest: "75 sec" },
          { name: "Hip Thrust", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Leg Extension", sets: 2, reps: "12", rest: "60 sec" },
          { name: "Plank", sets: 3, reps: "30 sec", rest: "45 sec" },
        ],
      },
      {
        day: "Sunday",
        restDay: true,
        title: "Rest Day",
        focus: "Recovery",
        exercises: [],
      },
    ],
  },
  {
    id: "apprentice-strength",
    title: "Progressive Strength",
    level: "Apprentice",
    goal: "Improve strength across major movement patterns",
    duration: "6 weeks",
    daysPerWeek: 4,
    equipment: "Barbell, dumbbells, rack",
    description:
      "A moderate-volume strength routine focused on controlled progression.",
    schedule: [
      {
        day: "Monday",
        title: "Squat Focus",
        focus: "Lower-body strength",
        exercises: [
          { name: "Barbell Back Squat", sets: 3, reps: "6-8", rest: "120 sec" },
          { name: "Romanian Deadlift", sets: 3, reps: "8", rest: "90 sec" },
          { name: "Walking Lunges", sets: 2, reps: "10 each side", rest: "75 sec" },
          { name: "Calf Raises", sets: 3, reps: "12", rest: "45 sec" },
        ],
      },
      {
        day: "Tuesday",
        title: "Upper Strength",
        focus: "Pressing and pulling",
        exercises: [
          { name: "Bench Press", sets: 3, reps: "6-8", rest: "120 sec" },
          { name: "Barbell Row", sets: 3, reps: "8", rest: "90 sec" },
          { name: "Overhead Press", sets: 3, reps: "8", rest: "90 sec" },
          { name: "Lat Pulldown", sets: 2, reps: "10", rest: "75 sec" },
        ],
      },
      {
        day: "Wednesday",
        restDay: true,
        title: "Recovery",
        focus: "Rest",
        exercises: [],
      },
      {
        day: "Thursday",
        title: "Deadlift Focus",
        focus: "Posterior chain",
        exercises: [
          { name: "Conventional Deadlift", sets: 3, reps: "5", rest: "150 sec" },
          { name: "Hip Thrust", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Leg Curl", sets: 3, reps: "10", rest: "60 sec" },
          { name: "Side Plank", sets: 2, reps: "30 sec each side", rest: "45 sec" },
        ],
      },
      {
        day: "Friday",
        restDay: true,
        title: "Recovery",
        focus: "Light mobility",
        exercises: [],
      },
      {
        day: "Saturday",
        title: "Upper Volume",
        focus: "Upper-body development",
        exercises: [
          { name: "Incline Dumbbell Press", sets: 3, reps: "10", rest: "75 sec" },
          { name: "Seated Cable Row", sets: 3, reps: "10", rest: "75 sec" },
          { name: "Lateral Raises", sets: 3, reps: "12", rest: "60 sec" },
          { name: "Biceps Curl", sets: 2, reps: "12", rest: "60 sec" },
          { name: "Triceps Pushdown", sets: 2, reps: "12", rest: "60 sec" },
        ],
      },
      {
        day: "Sunday",
        restDay: true,
        title: "Rest Day",
        focus: "Recovery",
        exercises: [],
      },
    ],
  },
  {
    id: "pro-push-pull-legs",
    title: "Pro Push Pull Legs",
    level: "Pro",
    goal: "Advanced hypertrophy and balanced muscle development",
    duration: "8 weeks",
    daysPerWeek: 5,
    equipment: "Full gym",
    description:
      "A higher-volume program for experienced trainees who can manage demanding sessions and recovery.",
    schedule: [
      {
        day: "Monday",
        title: "Push",
        focus: "Chest, shoulders and triceps",
        exercises: [
          { name: "Barbell Bench Press", sets: 4, reps: "6-8", rest: "150 sec" },
          { name: "Incline Dumbbell Press", sets: 3, reps: "8-10", rest: "120 sec" },
          { name: "Seated Shoulder Press", sets: 3, reps: "8-10", rest: "90 sec" },
          { name: "Cable Lateral Raise", sets: 3, reps: "12-15", rest: "60 sec" },
          { name: "Triceps Pushdown", sets: 3, reps: "10-12", rest: "60 sec" },
        ],
      },
      {
        day: "Tuesday",
        title: "Pull",
        focus: "Back and biceps",
        exercises: [
          { name: "Pull-ups", sets: 4, reps: "6-10", rest: "120 sec" },
          { name: "Barbell Row", sets: 4, reps: "8", rest: "120 sec" },
          { name: "Chest-supported Row", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Face Pulls", sets: 3, reps: "15", rest: "60 sec" },
          { name: "Dumbbell Curl", sets: 3, reps: "10-12", rest: "60 sec" },
        ],
      },
      {
        day: "Wednesday",
        title: "Legs",
        focus: "Quads, hamstrings and calves",
        exercises: [
          { name: "Barbell Back Squat", sets: 4, reps: "6-8", rest: "150 sec" },
          { name: "Romanian Deadlift", sets: 3, reps: "8-10", rest: "120 sec" },
          { name: "Leg Press", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Leg Curl", sets: 3, reps: "12", rest: "60 sec" },
          { name: "Calf Raises", sets: 4, reps: "12-15", rest: "60 sec" },
        ],
      },
      {
        day: "Thursday",
        restDay: true,
        title: "Recovery",
        focus: "Rest or light mobility",
        exercises: [],
      },
      {
        day: "Friday",
        title: "Upper Body",
        focus: "Upper-body volume",
        exercises: [
          { name: "Incline Bench Press", sets: 3, reps: "8", rest: "120 sec" },
          { name: "Weighted Pull-ups", sets: 3, reps: "6-8", rest: "120 sec" },
          { name: "Dumbbell Shoulder Press", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Cable Row", sets: 3, reps: "10", rest: "75 sec" },
          { name: "Lateral Raises", sets: 3, reps: "15", rest: "60 sec" },
        ],
      },
      {
        day: "Saturday",
        title: "Lower Body and Core",
        focus: "Lower-body volume",
        exercises: [
          { name: "Front Squat", sets: 3, reps: "8", rest: "120 sec" },
          { name: "Hip Thrust", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Bulgarian Split Squat", sets: 3, reps: "10 each side", rest: "90 sec" },
          { name: "Hanging Knee Raise", sets: 3, reps: "12", rest: "60 sec" },
        ],
      },
      {
        day: "Sunday",
        restDay: true,
        title: "Rest Day",
        focus: "Recovery",
        exercises: [],
      },
    ],
  },
  {
    id: "pro-strength-performance",
    title: "Pro Strength Performance",
    level: "Pro",
    goal: "Develop advanced strength in major lifts",
    duration: "8 weeks",
    daysPerWeek: 5,
    equipment: "Barbell, rack, bench, plates",
    description:
      "A demanding strength-focused split for experienced lifters with established technique.",
    schedule: [
      {
        day: "Monday",
        title: "Heavy Squat",
        focus: "Squat strength",
        exercises: [
          { name: "Barbell Back Squat", sets: 4, reps: "4-6", rest: "180 sec" },
          { name: "Paused Squat", sets: 3, reps: "5", rest: "150 sec" },
          { name: "Leg Curl", sets: 3, reps: "10", rest: "75 sec" },
          { name: "Weighted Plank", sets: 3, reps: "30 sec", rest: "60 sec" },
        ],
      },
      {
        day: "Tuesday",
        title: "Heavy Bench",
        focus: "Pressing strength",
        exercises: [
          { name: "Barbell Bench Press", sets: 4, reps: "4-6", rest: "180 sec" },
          { name: "Close-grip Bench Press", sets: 3, reps: "6", rest: "120 sec" },
          { name: "Barbell Row", sets: 4, reps: "8", rest: "120 sec" },
          { name: "Triceps Extension", sets: 3, reps: "10", rest: "60 sec" },
        ],
      },
      {
        day: "Wednesday",
        title: "Deadlift",
        focus: "Posterior-chain strength",
        exercises: [
          { name: "Conventional Deadlift", sets: 4, reps: "3-5", rest: "180 sec" },
          { name: "Romanian Deadlift", sets: 3, reps: "8", rest: "120 sec" },
          { name: "Pull-ups", sets: 3, reps: "8", rest: "90 sec" },
          { name: "Farmer Carry", sets: 3, reps: "30 sec", rest: "90 sec" },
        ],
      },
      {
        day: "Thursday",
        restDay: true,
        title: "Recovery",
        focus: "Rest and mobility",
        exercises: [],
      },
      {
        day: "Friday",
        title: "Strength Volume",
        focus: "Squat and press variations",
        exercises: [
          { name: "Front Squat", sets: 3, reps: "6", rest: "150 sec" },
          { name: "Incline Bench Press", sets: 3, reps: "8", rest: "120 sec" },
          { name: "Chest-supported Row", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Lateral Raises", sets: 3, reps: "12", rest: "60 sec" },
        ],
      },
      {
        day: "Saturday",
        title: "Accessory Strength",
        focus: "Supporting muscle groups",
        exercises: [
          { name: "Bulgarian Split Squat", sets: 3, reps: "8 each side", rest: "90 sec" },
          { name: "Hip Thrust", sets: 3, reps: "10", rest: "90 sec" },
          { name: "Lat Pulldown", sets: 3, reps: "10", rest: "75 sec" },
          { name: "Biceps Curl", sets: 3, reps: "12", rest: "60 sec" },
          { name: "Side Plank", sets: 3, reps: "30 sec each side", rest: "45 sec" },
        ],
      },
      {
        day: "Sunday",
        restDay: true,
        title: "Rest Day",
        focus: "Recovery",
        exercises: [],
      },
    ],
  },
];

export const getWorkoutPrograms = () => workoutPrograms;

export const getWorkoutProgramById = (id) =>
  workoutPrograms.find((program) => program.id === id) || null;

export const getActiveProgram = () => {
  try {
    const saved = localStorage.getItem(PROGRAM_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const enrollInProgram = (programId) => {
  const program = getWorkoutProgramById(programId);

  if (!program) {
    throw new Error("Workout program not found.");
  }

  const enrollment = {
    ...program,
    enrolledAt: new Date().toISOString(),
    completedDays: [],
  };

  localStorage.setItem(PROGRAM_KEY, JSON.stringify(enrollment));

  return enrollment;
};

export const clearActiveProgram = () => {
  localStorage.removeItem(PROGRAM_KEY);
};

export const updateProgramProgress = (completedDays) => {
  const activeProgram = getActiveProgram();

  if (!activeProgram) {
    throw new Error("You do not have an active workout program.");
  }

  const updatedProgram = {
    ...activeProgram,
    completedDays,
  };

  localStorage.setItem(PROGRAM_KEY, JSON.stringify(updatedProgram));

  return updatedProgram;
};
