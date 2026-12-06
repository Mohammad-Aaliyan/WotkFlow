
const OfficialExercise = require("../models/OfficialExercise");
const OfficialFood = require("../models/OfficialFood");
const WorkoutProgram = require("../models/WorkoutProgram");

const getSearchFilter = (search) => {
  if (!search) return {};

  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return {
    $or: [
      { name: { $regex: escaped, $options: "i" } },
      { description: { $regex: escaped, $options: "i" } },
      { category: { $regex: escaped, $options: "i" } }
    ]
  };
};

const getPagination = (req) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);

  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
};

const sendLibraryResponse = (res, items, total, pagination) => {
  return res.status(200).json({
    success: true,
    items,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      pages: Math.ceil(total / pagination.limit)
    }
  });
};

exports.getExercises = async (req, res) => {
  try {
    const pagination = getPagination(req);
    const filter = {
      active: true,
      ...getSearchFilter(String(req.query.search || "").trim())
    };

    if (req.query.category) filter.category = req.query.category;
    if (req.query.difficulty) filter.difficulty = req.query.difficulty;

    const [items, total] = await Promise.all([
      OfficialExercise.find(filter)
        .sort({ name: 1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      OfficialExercise.countDocuments(filter)
    ]);

    return sendLibraryResponse(res, items, total, pagination);
  } catch (error) {
    console.error("Official exercises error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load exercises"
    });
  }
};

exports.getFoods = async (req, res) => {
  try {
    const pagination = getPagination(req);
    const filter = {
      active: true,
      ...getSearchFilter(String(req.query.search || "").trim())
    };

    if (req.query.category) filter.category = req.query.category;

    const [items, total] = await Promise.all([
      OfficialFood.find(filter)
        .sort({ name: 1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      OfficialFood.countDocuments(filter)
    ]);

    return sendLibraryResponse(res, items, total, pagination);
  } catch (error) {
    console.error("Official foods error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load foods"
    });
  }
};

exports.getPrograms = async (req, res) => {
  try {
    const pagination = getPagination(req);
    const filter = {
      active: true,
      ...getSearchFilter(String(req.query.search || "").trim())
    };

    if (req.query.category) filter.category = req.query.category;
    if (req.query.difficulty) filter.difficulty = req.query.difficulty;

    const [items, total] = await Promise.all([
      WorkoutProgram.find(filter)
        .populate("exercises.exercise")
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      WorkoutProgram.countDocuments(filter)
    ]);

    return sendLibraryResponse(res, items, total, pagination);
  } catch (error) {
    console.error("Official programs error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load workout programs"
    });
  }
};
