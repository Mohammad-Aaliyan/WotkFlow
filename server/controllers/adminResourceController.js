
const Workout = require("../models/Workout");
const WorkoutSession = require("../models/WorkoutSession");
const CustomExercise = require("../models/CustomExercise");

const CustomFood = require("../models/CustomFood");
const FoodLog = require("../models/FoodLog");
const MealPlan = require("../models/MealPlan");

const Scan = require("../models/Scan");
const Achievement = require("../models/Achievement");

const resourceModels = {
  workouts: [
    { name: "Workouts", model: Workout },
    { name: "Workout Sessions", model: WorkoutSession },
    { name: "Custom Exercises", model: CustomExercise }
  ],
  nutrition: [
    { name: "Custom Foods", model: CustomFood },
    { name: "Food Logs", model: FoodLog },
    { name: "Meal Plans", model: MealPlan }
  ],
  scans: [
    { name: "Scans", model: Scan }
  ],
  achievements: [
    { name: "Achievements", model: Achievement }
  ]
};

const getAdminResource = async (req, res) => {
  try {
    const resource = resourceModels[req.params.resource];

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Management resource not found"
      });
    }

    const results = await Promise.all(
      resource.map(async (item) => {
        const [total, records] = await Promise.all([
          item.model.countDocuments(),
          item.model
            .find()
            .sort({ createdAt: -1, _id: -1 })
            .limit(50)
            .lean()
        ]);

        return {
          name: item.name,
          total,
          records
        };
      })
    );

    return res.status(200).json({
      success: true,
      resource: req.params.resource,
      sections: results
    });
  } catch (error) {
    console.error("Admin resource error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load management data"
    });
  }
};

module.exports = {
  getAdminResource
};
