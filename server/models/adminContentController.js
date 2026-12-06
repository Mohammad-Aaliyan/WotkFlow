
const mongoose = require("mongoose");

const OfficialExercise = require("../models/OfficialExercise");
const OfficialFood = require("../models/OfficialFood");
const WorkoutProgram = require("../models/WorkoutProgram");
const Achievement = require("../models/Achievement");

const contentModels = {
  exercises: OfficialExercise,
  foods: OfficialFood,
  programs: WorkoutProgram,
  achievements: Achievement
};

const allowedFields = {
  exercises: [
    "name",
    "description",
    "category",
    "equipment",
    "muscleGroups",
    "difficulty",
    "instructions",
    "defaultSets",
    "defaultReps",
    "defaultDuration",
    "estimatedCaloriesPerMinute",
    "active"
  ],
  foods: [
    "name",
    "description",
    "category",
    "servingSize",
    "servingUnit",
    "calories",
    "protein",
    "carbohydrates",
    "fat",
    "verified",
    "active"
  ],
  programs: [
    "name",
    "description",
    "category",
    "difficulty",
    "duration",
    "targetDaysPerWeek",
    "exercises",
    "active"
  ],
  achievements: [
    "key",
    "title",
    "description",
    "category",
    "icon",
    "xpReward",
    "requirement",
    "metric",
    "active"
  ]
};

const getModel = (resource) => contentModels[resource];

const getAllowedData = (resource, body) => {
  const data = {};

  for (const field of allowedFields[resource]) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  return data;
};

const handleError = (res, error, action) => {
  console.error(`${action} error:`, error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "An item with this unique value already exists"
    });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  return res.status(500).json({
    success: false,
    message: `Unable to ${action.toLowerCase()}`
  });
};

exports.getOfficialContent = async (req, res) => {
  try {
    const Model = getModel(req.params.resource);

    if (!Model) {
      return res.status(404).json({
        success: false,
        message: "Content section not found"
      });
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const search = String(req.query.search || "").trim();

    const filter = {};

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchableFields =
        req.params.resource === "achievements"
          ? ["title", "key", "description"]
          : ["name", "description"];

      filter.$or = searchableFields.map((field) => ({
        [field]: { $regex: escapedSearch, $options: "i" }
      }));
    }

    const [items, total] = await Promise.all([
      Model.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate(
          req.params.resource === "programs"
            ? "exercises.exercise"
            : []
        )
        .lean(),
      Model.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return handleError(res, error, "Load content");
  }
};

exports.createOfficialContent = async (req, res) => {
  try {
    const resource = req.params.resource;
    const Model = getModel(resource);

    if (!Model) {
      return res.status(404).json({
        success: false,
        message: "Content section not found"
      });
    }

    const data = getAllowedData(resource, req.body);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide content fields to create an item"
      });
    }

    const item = await Model.create(data);

    return res.status(201).json({
      success: true,
      message: "Official content created successfully",
      item
    });
  } catch (error) {
    return handleError(res, error, "Create content");
  }
};

exports.updateOfficialContent = async (req, res) => {
  try {
    const resource = req.params.resource;
    const Model = getModel(resource);

    if (!Model) {
      return res.status(404).json({
        success: false,
        message: "Content section not found"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid content ID"
      });
    }

    const data = getAllowedData(resource, req.body);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide fields to update"
      });
    }

    const item = await Model.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      {
        new: true,
        runValidators: true
      }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Content item not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Official content updated successfully",
      item
    });
  } catch (error) {
    return handleError(res, error, "Update content");
  }
};

exports.deleteOfficialContent = async (req, res) => {
  try {
    const Model = getModel(req.params.resource);

    if (!Model) {
      return res.status(404).json({
        success: false,
        message: "Content section not found"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid content ID"
      });
    }

    const item = await Model.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Content item not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Official content deleted successfully"
    });
  } catch (error) {
    return handleError(res, error, "Delete content");
  }
};
