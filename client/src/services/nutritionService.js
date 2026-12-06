
import api from "./api";

const FOOD_KEY = "wotkflow_food_logs";
const MEAL_KEY = "wotkflow_meal_plan";
const MEAL_SYNC_KEY = "wotkflow_meal_plan_synced";

export const foodItems = [
  { id: "f1", name: "Boiled Egg", category: "Protein", serving: "1 large", calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3 },
  { id: "f2", name: "Chicken Breast", category: "Protein", serving: "100g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: "f3", name: "White Rice", category: "Grains", serving: "100g cooked", calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { id: "f4", name: "Banana", category: "Fruits", serving: "1 medium", calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { id: "f5", name: "Apple", category: "Fruits", serving: "1 medium", calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { id: "f6", name: "Oats", category: "Grains", serving: "40g", calories: 150, protein: 5, carbs: 27, fat: 3 },
  { id: "f7", name: "Milk", category: "Dairy", serving: "250ml", calories: 122, protein: 8, carbs: 12, fat: 5 },
  { id: "f8", name: "Greek Yogurt", category: "Dairy", serving: "100g", calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { id: "f9", name: "Almonds", category: "Nuts", serving: "28g", calories: 164, protein: 6, carbs: 6, fat: 14 },
  { id: "f10", name: "Sweet Potato", category: "Vegetables", serving: "100g", calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
  { id: "f11", name: "Broccoli", category: "Vegetables", serving: "100g", calories: 34, protein: 2.8, carbs: 6.6, fat: 0.4 },
  { id: "f12", name: "Whole Wheat Bread", category: "Grains", serving: "1 slice", calories: 81, protein: 4, carbs: 14, fat: 1.1 },
  { id: "f13", name: "Peanut Butter", category: "Nuts", serving: "1 tbsp", calories: 94, protein: 3.6, carbs: 3.2, fat: 8 },
  { id: "f14", name: "Salmon", category: "Protein", serving: "100g", calories: 208, protein: 20, carbs: 0, fat: 13 },
  { id: "f15", name: "Orange", category: "Fruits", serving: "1 medium", calories: 62, protein: 1.2, carbs: 15.4, fat: 0.2 }
];

const read = (key, fallback = []) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const today = () => {
  const date = new Date();
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 10);
};

const normalizeMealPlan = (plan = {}) => {
  const mealNames = ["Breakfast", "Lunch", "Dinner", "Snacks"];

  return Object.fromEntries(
    mealNames.map((meal) => [
      meal,
      Array.isArray(plan[meal])
        ? plan[meal].map((food, index) => ({
            ...food,
            planId: food.planId || food._id || `${food.id || "food"}-${index}-${Date.now()}`
          }))
        : []
    ])
  );
};

const hasPlannedFoods = (plan) => {
  return Object.values(normalizeMealPlan(plan)).some(
    (items) => items.length > 0
  );
};

export const getFoodLogs = () => read(FOOD_KEY);

export const getTodayLogs = () =>
  getFoodLogs().filter((item) => item.date === today());

export const addFoodLog = (food, meal, servings = 1) => {
  const logs = getFoodLogs();

  const entry = {
    ...food,
    logId: crypto.randomUUID(),
    meal,
    servings: Number(servings),
    calories: Math.round(food.calories * servings),
    protein: Number((food.protein * servings).toFixed(1)),
    carbs: Number((food.carbs * servings).toFixed(1)),
    fat: Number((food.fat * servings).toFixed(1)),
    date: today(),
    loggedAt: new Date().toISOString()
  };

  write(FOOD_KEY, [...logs, entry]);
  return entry;
};

export const deleteFoodLog = (logId) => {
  const updated = getFoodLogs().filter(
    (item) => item.logId !== logId
  );

  write(FOOD_KEY, updated);
  return updated;
};

export const getDailyTotals = () => {
  return getTodayLogs().reduce((total, item) => ({
    calories: total.calories + Number(item.calories || 0),
    protein: total.protein + Number(item.protein || 0),
    carbs: total.carbs + Number(item.carbs || 0),
    fat: total.fat + Number(item.fat || 0)
  }), {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });
};

export const getMealPlan = () => {
  return normalizeMealPlan(read(MEAL_KEY, {}));
};

export const saveMealPlan = (plan) => {
  const normalized = normalizeMealPlan(plan);
  write(MEAL_KEY, normalized);
  return normalized;
};

export const getMealPlanFromApi = async () => {
  const response = await api.get("/personal/meal-plan");

  let serverPlan = normalizeMealPlan(response.data?.plan || {});
  const localPlan = normalizeMealPlan(read(MEAL_KEY, {}));
  const alreadySynced = localStorage.getItem(MEAL_SYNC_KEY) === "true";

  if (!alreadySynced && hasPlannedFoods(localPlan) && !hasPlannedFoods(serverPlan)) {
    const migrationResponse = await api.put("/personal/meal-plan", {
      plan: localPlan
    });

    serverPlan = normalizeMealPlan(
      migrationResponse.data?.plan || localPlan
    );
  }

  write(MEAL_KEY, serverPlan);
  localStorage.setItem(MEAL_SYNC_KEY, "true");

  return serverPlan;
};

export const saveMealPlanToApi = async (plan) => {
  const normalized = normalizeMealPlan(plan);

  const response = await api.put("/personal/meal-plan", {
    plan: normalized
  });

  const savedPlan = normalizeMealPlan(
    response.data?.plan || normalized
  );

  write(MEAL_KEY, savedPlan);
  localStorage.setItem(MEAL_SYNC_KEY, "true");

  return savedPlan;
};

export const syncLocalFoodLogs = async () => {
  const logs = getFoodLogs();

  for (const log of logs) {
    if (log._id || log.serverId) continue;

    const response = await api.post("/personal/food-logs", {
      foodId: log.id,
      name: log.name,
      category: log.category,
      serving: log.serving,
      meal: log.meal,
      servings: log.servings,
      calories: log.calories,
      protein: log.protein,
      carbs: log.carbs,
      fat: log.fat,
      date: log.date
    });

    const saved = response.data;

    const updated = getFoodLogs().map((item) =>
      item.logId === log.logId
        ? {
            ...saved,
            logId: saved.logId || saved._id,
            serverId: saved._id
          }
        : item
    );

    write(FOOD_KEY, updated);
  }
};

export const getFoodLogsFromApi = async (date = today()) => {
  await syncLocalFoodLogs();

  const response = await api.get("/personal/food-logs", {
    params: { date }
  });

  const logs = response.data.map((item) => ({
    ...item,
    logId: item.logId || item._id
  }));

  const otherDates = getFoodLogs().filter(
    (item) => item.date !== date
  );

  write(FOOD_KEY, [...otherDates, ...logs]);

  return logs;
};

export const addFoodLogToApi = async (food, meal, servings = 1) => {
  const amount = Number(servings);

  const response = await api.post("/personal/food-logs", {
    foodId: food.id || food._id,
    name: food.name,
    category: food.category,
    serving: food.serving || food.servingSize,
    meal,
    servings: amount,
    calories: Math.round(Number(food.calories) * amount),
    protein: Number((Number(food.protein) * amount).toFixed(1)),
    carbs: Number(
      (Number(food.carbs ?? food.carbohydrates) * amount).toFixed(1)
    ),
    fat: Number((Number(food.fat) * amount).toFixed(1)),
    date: today()
  });

  const entry = {
    ...response.data,
    logId: response.data.logId || response.data._id
  };

  write(FOOD_KEY, [...getFoodLogs(), entry]);

  return entry;
};

export const deleteFoodLogFromApi = async (logId) => {
  await api.delete(`/personal/food-logs/${logId}`);

  const updated = getFoodLogs().filter(
    (item) => item.logId !== logId && item._id !== logId
  );

  write(FOOD_KEY, updated);

  return updated;
};

export const logPlannedMealsToApi = async (date) => {
  const response = await api.post("/personal/food-logs/log-planned", {
    date
  });

  return response.data;
};
