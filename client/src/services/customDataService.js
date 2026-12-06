
import api from "./api";

const validateFoodData = (data) => {
  const foodData = {
    name: String(data.name || "").trim(),
    description: String(data.description || ""),
    category: data.category || "Other",
    servingSize: Number(data.servingSize),
    servingUnit: data.servingUnit || "g",
    calories: Number(data.calories),
    protein: Number(data.protein),
    carbohydrates: Number(data.carbohydrates),
    fat: Number(data.fat)
  };

  if (!foodData.name) {
    throw new Error("Please provide a food name.");
  }

  if (!Number.isFinite(foodData.servingSize) || foodData.servingSize <= 0) {
    throw new Error("Please provide a valid serving size.");
  }

  const allowedUnits = ["g", "ml", "serving", "piece"];

  if (!allowedUnits.includes(foodData.servingUnit)) {
    throw new Error("Please select a valid serving unit.");
  }

  const numericFields = ["calories", "protein", "carbohydrates", "fat"];

  for (const field of numericFields) {
    if (!Number.isFinite(foodData[field]) || foodData[field] < 0) {
      throw new Error(`Please provide a valid ${field} value.`);
    }
  }

  return foodData;
};

export const getFoods = async () => {
  const response = await api.get("/custom-foods");
  return response.data;
};

export const createFood = async (data) => {
  const response = await api.post("/custom-foods", data);
  return response.data;
};

export const createFoodFromScan = async (data) => {
  const foodData = validateFoodData(data);
  const response = await api.post("/custom-foods", foodData);
  return response.data;
};

export const analyzeFood = async (data) => {
  const response = await api.post("/custom-foods/analyze", data);
  return response.data;
};

export const updateFood = async (id, data) => {
  const response = await api.put(`/custom-foods/${id}`, data);
  return response.data;
};

export const deleteFood = async (id) => {
  const response = await api.delete(`/custom-foods/${id}`);
  return response.data;
};

export const getExercises = async () => {
  const response = await api.get("/custom-exercises");
  return response.data;
};

export const createExercise = async (data) => {
  const response = await api.post("/custom-exercises", data);
  return response.data;
};

export const analyzeExercise = async (data) => {
  const response = await api.post("/custom-exercises/analyze", data);
  return response.data;
};

export const updateExercise = async (id, data) => {
  const response = await api.put(`/custom-exercises/${id}`, data);
  return response.data;
};

export const deleteExercise = async (id) => {
  const response = await api.delete(`/custom-exercises/${id}`);
  return response.data;
};

export const getGoals = async () => {
  const response = await api.get("/fitness-goals");
  return response.data;
};

export const createGoal = async (data) => {
  const response = await api.post("/fitness-goals", data);
  return response.data;
};

export const analyzeGoal = async (data) => {
  const response = await api.post("/fitness-goals/analyze", data);
  return response.data;
};

export const updateGoal = async (id, data) => {
  const response = await api.put(`/fitness-goals/${id}`, data);
  return response.data;
};

export const deleteGoal = async (id) => {
  const response = await api.delete(`/fitness-goals/${id}`);
  return response.data;
};

const customDataService = {
  getFoods,
  createFood,
  createFoodFromScan,
  analyzeFood,
  updateFood,
  deleteFood,
  getExercises,
  createExercise,
  analyzeExercise,
  updateExercise,
  deleteExercise,
  getGoals,
  createGoal,
  analyzeGoal,
  updateGoal,
  deleteGoal
};

export default customDataService;
