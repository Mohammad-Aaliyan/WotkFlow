
const CoachConversation = require("../models/CoachConversation");
const { chatWithCoach } = require("../services/aiService");

const getUserId = (req) => req.user._id;

const getConversations = async (req, res) => {
  try {
    const conversations = await CoachConversation.find({
      user: getUserId(req)
    })
      .select("title messages createdAt updatedAt")
      .sort({ updatedAt: -1 })
      .limit(50);

    res.json({ conversations });
  } catch (error) {
    console.error("Get conversations error:", error);
    res.status(500).json({
      message: "Unable to load coach conversations."
    });
  }
};

const getConversation = async (req, res) => {
  try {
    const conversation = await CoachConversation.findOne({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found."
      });
    }

    res.json({ conversation });
  } catch (error) {
    res.status(400).json({
      message: "Invalid conversation ID."
    });
  }
};



const sendMessage = async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();
    const conversationId = req.body.conversationId;

    if (!message) {
      return res.status(400).json({
        message: "Please enter a message."
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        message: "Messages cannot exceed 4000 characters."
      });
    }

    let conversation = null;

    if (conversationId) {
      if (!require("mongoose").isValidObjectId(conversationId)) {
        return res.status(400).json({
          message: "Invalid conversation ID."
        });
      }

      conversation = await CoachConversation.findOne({
        _id: conversationId,
        user: getUserId(req)
      });

      if (!conversation) {
        return res.status(404).json({
          message: "Conversation not found."
        });
      }
    }

    const previousMessages = conversation
      ? conversation.messages.slice(-12).map((item) => ({
          role: item.role,
          content: String(item.content || "")
        }))
      : [];

    const rawResult = await chatWithCoach({
      message,
      history: previousMessages
    });

    const aiResult =
      rawResult && typeof rawResult === "object" && !Array.isArray(rawResult)
        ? rawResult
        : {};

    const reply =
      typeof aiResult.reply === "string"
        ? aiResult.reply.trim()
        : "";

    if (!reply) {
      return res.status(502).json({
        message: "The AI Coach returned an invalid response. Please try again."
      });
    }

    const suggestions = Array.isArray(aiResult.suggestions)
      ? aiResult.suggestions
          .map((item) => {
            if (typeof item === "string") return item.trim();

            if (item && typeof item === "object") {
              return String(
                item.text || item.title || item.label || ""
              ).trim();
            }

            return "";
          })
          .filter(Boolean)
          .slice(0, 3)
      : [];

    const followUpQuestion =
      typeof aiResult.followUpQuestion === "string"
        ? aiResult.followUpQuestion.trim()
        : "";

    const safetyNote =
      typeof aiResult.safetyNote === "string"
        ? aiResult.safetyNote.trim()
        : "";

    if (!conversation) {
      conversation = new CoachConversation({
        user: getUserId(req),
        title: message.slice(0, 60),
        messages: []
      });
    }

    conversation.messages.push(
      { role: "user", content: message },
      { role: "assistant", content: reply }
    );

    await conversation.save();

    return res.json({
      conversationId: conversation._id,
      message: {
        role: "assistant",
        content: reply
      },
      suggestions,
      followUpQuestion,
      safetyNote
    });
  } catch (error) {
    console.error("AI Coach error:", error);

    return res.status(500).json({
      message: error.message || "Unable to contact the AI Coach."
    });
  }
};

const deleteConversation = async (req, res) => {
  try {
    const conversation = await CoachConversation.findOneAndDelete({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found."
      });
    }

    res.json({
      message: "Conversation deleted successfully."
    });
  } catch (error) {
    res.status(400).json({
      message: "Unable to delete this conversation."
    });
  }
};

module.exports = {
  getConversations,
  getConversation,
  sendMessage,
  deleteConversation
};
