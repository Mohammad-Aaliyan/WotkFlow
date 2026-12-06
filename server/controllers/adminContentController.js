
const mongoose = require("mongoose");

const OfficialExercise = require("../models/OfficialExercise");
const OfficialFood = require("../models/OfficialFood");
const WorkoutProgram = require("../models/WorkoutProgram");
const Achievement = require("../models/Achievement");

const resources = {
  exercises: {
    model: OfficialExercise,
    fields: [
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
    ]
  },
  foods: {
    model: OfficialFood,
    fields: [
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
    ]
  },
  programs: {
    model: WorkoutProgram,
    fields: [
      "name",
      "description",
      "category",
      "difficulty",
      "duration",
      "targetDaysPerWeek",
      "exercises",
      "active"
    ]
  },
  achievements: {
    model: Achievement,
    fields: [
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
  }
};

const getResource = (resource) => resources[resource];

const getAllowedData = (body, fields) => {
  const data = {};

  fields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  });

  return data;
};

const handleError = (res, error) => {
  console.error("Admin content error:", error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with this unique value already exists"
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
    message: "Unable to process content request"
  });
};

exports.getOfficialContent = async (req, res) => {
  try {
    const resource = getResource(req.params.resource);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Content category not found"
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const search = String(req.query.search || "").trim();

    const filter = {};

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } }
      ];
    }

    if (req.query.status === "active") {
      filter.active = true;
    } else if (req.query.status === "inactive") {
      filter.active = false;
    }

    let query = resource.model
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    if (req.params.resource === "programs") {
      query = query.populate("exercises.exercise");
    }

    const [items, total] = await Promise.all([
      query,
      resource.model.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.createOfficialContent = async (req, res) => {
  try {
    const resource = getResource(req.params.resource);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Content category not found"
      });
    }

    const data = getAllowedData(req.body, resource.fields);

    const item = await resource.model.create(data);

    let result = item;

    if (req.params.resource === "programs") {
      result = await resource.model
        .findById(item._id)
        .populate("exercises.exercise");
    }

    return res.status(201).json({
      success: true,
      message: "Official content created successfully",
      item: result
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.updateOfficialContent = async (req, res) => {
  try {
    const resource = getResource(req.params.resource);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Content category not found"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid content ID"
      });
    }

    const data = getAllowedData(req.body, resource.fields);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields were provided"
      });
    }

    const item = await resource.model.findByIdAndUpdate(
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
        message: "Content not found"
      });
    }

    let result = item;

    if (req.params.resource === "programs") {
      result = await resource.model
        .findById(item._id)
        .populate("exercises.exercise");
    }

    return res.status(200).json({
      success: true,
      message: "Official content updated successfully",
      item: result
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.deleteOfficialContent = async (req, res) => {
  try {
    const resource = getResource(req.params.resource);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Content category not found"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid content ID"
      });
    }

    if (req.params.resource === "exercises") {
      const isUsed = await WorkoutProgram.exists({
        "exercises.exercise": req.params.id
      });

      if (isUsed) {
        return res.status(409).json({
          success: false,
          message: "This exercise is used in a workout program. Deactivate it instead."
        });
      }
    }

    const item = await resource.model.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Content not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Official content deleted successfully"
    });
  } catch (error) {
    return handleError(res, error);
  }
};
