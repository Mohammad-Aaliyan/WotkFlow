
import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Send,
  Plus,
  MessageSquare,
  Trash2,
  LoaderCircle,
  Sparkles,
  User,
  Dumbbell,
  Utensils,
  Target,
  RefreshCw
} from "lucide-react";
import api from "../services/api";

const starterPrompts = [
  {
    icon: Dumbbell,
    title: "Build a workout",
    prompt: "Help me create a beginner-friendly weekly workout plan."
  },
  {
    icon: Utensils,
    title: "Nutrition guidance",
    prompt: "Help me understand how to build a balanced daily meal plan."
  },
  {
    icon: Target,
    title: "Reach a fitness goal",
    prompt: "Help me create realistic milestones for my fitness goal."
  }
];
const safeString = (value) => {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);

  if (value && typeof value === "object") {
    return String(
      value.text || value.content || value.message || value.title || ""
    );
  }

  return "";
};

const safeStringArray = (value) => {
  if (!Array.isArray(value)) return [];

  return value
    .map(safeString)
    .filter((item) => item.trim().length > 0)
    .slice(0, 5);
};

const AICoach = () => {
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [followUpQuestion, setFollowUpQuestion] = useState("");
  const [safetyNote, setSafetyNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

  const loadConversations = async () => {
    try {
      const response = await api.get("/coach/conversations");
      setConversations(
      Array.isArray(response.data?.conversations)
        ? response.data.conversations
        : []
    );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load your conversation history."
      );
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end"
    });
  }, [messages, loading]);

  const startNewConversation = () => {
    setConversationId(null);
    setMessages([]);
    setMessage("");
    setSuggestions([]);
    setFollowUpQuestion("");
    setSafetyNote("");
    setError("");
  };

  const openConversation = async (id) => {
    try {
      setLoadingHistory(true);
      setError("");

      const response = await api.get(`/coach/conversations/${id}`);
      const conversation = response.data.conversation;

      setConversationId(conversation._id);
      setMessages(
        Array.isArray(conversation?.messages)
          ? conversation.messages
              .filter((item) => item && typeof item === "object")
              .map((item) => ({
                role: item.role === "user" ? "user" : "assistant",
                content: safeString(item.content)
              }))
          : []
      );
      setSuggestions([]);
      setFollowUpQuestion("");
      setSafetyNote("");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to open this conversation."
      );
    } finally {
      setLoadingHistory(false);
    }
  };

  const sendMessage = async (text = message) => {
    const content = text.trim();

    if (!content || loading) return;

    const userMessage = {
      role: "user",
      content
    };

    setMessages((previous) => [...previous, userMessage]);
    setMessage("");
    setSuggestions([]);
    setFollowUpQuestion("");
    setSafetyNote("");
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/coach/message", {
        message: content,
        conversationId
      });

      const data = response.data;

      setConversationId(data.conversationId);

      const assistantContent = safeString(data?.message?.content);

      if (!assistantContent) {
        throw new Error("The AI Coach returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: assistantContent
        }
      ]);

     setSuggestions(safeStringArray(data?.suggestions));
      setFollowUpQuestion(safeString(data?.followUpQuestion));
      setSafetyNote(safeString(data?.safetyNote));

      await loadConversations();
    } catch (error) {
      setMessages((previous) => previous.slice(0, -1));
      setMessage(content);
      setError(
        error.response?.data?.message ||
          "The AI Coach could not respond. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteConversation = async (id, event) => {
    event.stopPropagation();

    try {
      await api.delete(`/coach/conversations/${id}`);

      setConversations((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (conversationId === id) {
        startNewConversation();
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to delete this conversation."
      );
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  return (
    <div className="coach-page">
      <aside className="coach-history">
        <div className="coach-history-heading">
          <div>
            <span className="coach-eyebrow">YOUR ASSISTANT</span>
            <h2>AI Coach</h2>
          </div>

          <button
            type="button"
            className="coach-new-button"
            onClick={startNewConversation}
            aria-label="Start new conversation"
          >
            <Plus size={19} />
          </button>
        </div>

        <button
          type="button"
          className="coach-new-chat"
          onClick={startNewConversation}
        >
          <Plus size={17} />
          New conversation
        </button>

        <div className="coach-history-list">
          <span className="coach-section-label">
            RECENT CONVERSATIONS
          </span>

          {loadingHistory ? (
            <div className="coach-history-loading">
              <LoaderCircle className="spin" size={18} />
              Loading conversations...
            </div>
          ) : conversations.length === 0 ? (
            <p className="coach-history-empty">
              Your conversations will appear here.
            </p>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation._id}
                className={`coach-history-item ${
                  conversationId === conversation._id
                    ? "active"
                    : ""
                }`}
              >
                <button
                  type="button"
                  className="coach-history-open"
                  onClick={() => openConversation(conversation._id)}
                >
                  <MessageSquare size={16} />
                  <span>{conversation.title}</span>
                </button>

                <button
                  type="button"
                  className="coach-delete-button"
                  onClick={(event) =>
                    deleteConversation(conversation._id, event)
                  }
                  aria-label="Delete conversation"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="coach-history-footer">
          <Bot size={18} />
          <span>Your fitness companion</span>
        </div>
      </aside>

      <section className="coach-chat">
        <header className="coach-chat-header">
          <div className="coach-avatar">
            <Bot size={23} />
          </div>

          <div>
            <h1>WotkFlow AI Coach</h1>
            <p>
              Fitness guidance, workout planning and nutrition support
            </p>
          </div>

          <button
            type="button"
            className="coach-refresh-button"
            onClick={loadConversations}
            aria-label="Refresh conversations"
          >
            <RefreshCw size={17} />
          </button>
        </header>

        <div className="coach-messages">
          {messages.length === 0 ? (
            <div className="coach-welcome">
              <div className="coach-welcome-icon">
                <Sparkles size={28} />
              </div>

              <span className="coach-eyebrow">
                YOUR PERSONAL FITNESS ASSISTANT
              </span>

              <h2>Let's work towards your goals.</h2>

              <p>
                Ask questions, plan workouts, explore nutrition or get
                help building healthier habits.
              </p>

              <div className="coach-prompt-grid">
                {starterPrompts.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      type="button"
                      key={item.title}
                      className="coach-prompt-card"
                      onClick={() => sendMessage(item.prompt)}
                      disabled={loading}
                    >
                      <Icon size={20} />
                      <span>{item.title}</span>
                      <p>{item.prompt}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="coach-message-list">
              {messages.map((item, index) => (
                <div
                  key={`${index}-${item.role}`}
                  className={`coach-message-row ${
                    item.role === "user" ? "user" : "assistant"
                  }`}
                >
                  <div className="coach-message-avatar">
                    {item.role === "user" ? (
                      <User size={17} />
                    ) : (
                      <Bot size={18} />
                    )}
                  </div>

                  <div className="coach-message-content">
                    <span className="coach-message-author">
                      {item.role === "user" ? "You" : "WotkFlow Coach"}
                    </span>
                    <p>{item.content}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="coach-message-row assistant">
                  <div className="coach-message-avatar">
                    <Bot size={18} />
                  </div>

                  <div className="coach-typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}

          {error && (
            <div className="coach-error">
              {error}
            </div>
          )}
        </div>

        {(suggestions.length > 0 ||
          followUpQuestion ||
          safetyNote) && (
          <div className="coach-response-extras">
            {followUpQuestion && (
              <p className="coach-follow-up">
                {followUpQuestion}
              </p>
            )}

            {safetyNote && (
              <p className="coach-safety-note">
                {safetyNote}
              </p>
            )}

            {suggestions.length > 0 && (
              <div className="coach-suggestions">
                {suggestions.map((suggestion, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <form className="coach-input-area" onSubmit={handleSubmit}>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Ask your fitness coach anything..."
            rows={2}
            maxLength={4000}
            disabled={loading}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey
              ) {
                event.preventDefault();
                handleSubmit(event);
              }
            }}
          />

          <div className="coach-input-footer">
            <span>AI responses can contain mistakes. Check important advice.</span>

            <button
              type="submit"
              disabled={!message.trim() || loading}
            >
              {loading ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <Send size={18} />
              )}
              Send
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default AICoach;
