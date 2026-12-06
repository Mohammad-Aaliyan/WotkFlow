
import { useEffect, useState } from "react";
import {
  Trophy,
  Star,
  Award,
  Flame,
  Target,
  CalendarCheck,
  Dumbbell,
  Activity,
  Apple,
  Utensils,
  LockKeyhole,
  Sparkles,
  RefreshCw,
  Medal,
  TrendingUp
} from "lucide-react";

import api from "../services/api";

const iconMap = {
  trophy: Trophy,
  star: Star,
  award: Award,
  flame: Flame,
  target: Target,
  "calendar-check": CalendarCheck,
  dumbbell: Dumbbell,
  activity: Activity,
  apple: Apple,
  utensils: Utensils,
  medal: Medal
};

const categories = [
  { label: "All", value: "all" },
  { label: "Workout", value: "workout" },
  { label: "Nutrition", value: "nutrition" },
  { label: "Consistency", value: "consistency" },
  { label: "Goals", value: "goals" },
  { label: "Milestones", value: "milestone" }
];

const Achievements = () => {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [category, setCategory] = useState("all");
  const [showUnlocked, setShowUnlocked] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAchievements = async () => {
    try {
      setLoading(true);
      setError("");

      const [achievementResponse, historyResponse] = await Promise.all([
        api.get("/achievements"),
        api.get("/achievements/xp-history")
      ]);

      setData(achievementResponse.data);
      setHistory(historyResponse.data.transactions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your achievements."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAchievements();
  }, []);

  const summary = data?.summary || {};
  const achievements = data?.achievements || [];

  const filteredAchievements = achievements.filter((item) => {
    const categoryMatch =
      category === "all" || item.category === category;

    const statusMatch =
      showUnlocked === "all" ||
      (showUnlocked === "unlocked" && item.unlocked) ||
      (showUnlocked === "locked" && !item.unlocked);

    return categoryMatch && statusMatch;
  });

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  return (
    <div className="achievements-page">
      <section className="achievements-heading">
        <div>
          <span className="achievements-eyebrow">YOUR PROGRESSION</span>
          <h1>Achievements</h1>
          <p>Every workout and healthy habit moves you forward.</p>
        </div>

        <button
          className="achievements-refresh"
          onClick={loadAchievements}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </section>

      {error && (
        <div className="achievements-error">
          <span>{error}</span>
          <button onClick={loadAchievements}>Try again</button>
        </div>
      )}

      {loading ? (
        <div className="achievements-loading">
          <RefreshCw size={25} className="achievements-spinner" />
          <p>Loading your achievements...</p>
        </div>
      ) : data ? (
        <>
          <section className="achievement-level-panel">
            <div className="achievement-level-top">
              <div className="achievement-level-icon">
                <Trophy size={29} />
              </div>

              <div>
                <span>YOUR CURRENT LEVEL</span>
                <h2>Level {summary.level || 1}</h2>
                <p>{summary.totalXP || 0} total XP earned</p>
              </div>

              <div className="achievement-level-count">
                <strong>{summary.unlocked || 0}</strong>
                <span>Badges unlocked</span>
              </div>
            </div>

            <div className="achievement-xp-details">
              <span>
                {summary.currentLevelXP || 0} / {summary.nextLevelXP || 500} XP
              </span>
              <span>{summary.xpRemaining || 500} XP to next level</span>
            </div>

            <div className="achievement-xp-track">
              <div
                style={{
                  width: `${summary.levelProgress || 0}%`
                }}
              />
            </div>
          </section>

          <section className="achievement-summary-grid">
            <article>
              <div className="achievement-summary-icon">
                <Trophy size={20} />
              </div>
              <span>Total achievements</span>
              <strong>{summary.total || 0}</strong>
            </article>

            <article>
              <div className="achievement-summary-icon unlocked">
                <Star size={20} />
              </div>
              <span>Unlocked</span>
              <strong>{summary.unlocked || 0}</strong>
            </article>

            <article>
              <div className="achievement-summary-icon locked">
                <LockKeyhole size={20} />
              </div>
              <span>Still to unlock</span>
              <strong>{summary.locked || 0}</strong>
            </article>
          </section>

          <section className="achievement-collection">
            <div className="achievement-section-heading">
              <div>
                <h2>Your badge collection</h2>
                <p>Complete activities to unlock new achievements.</p>
              </div>

              <div className="achievement-status-filter">
                <button
                  className={showUnlocked === "all" ? "active" : ""}
                  onClick={() => setShowUnlocked("all")}
                >
                  All
                </button>
                <button
                  className={showUnlocked === "unlocked" ? "active" : ""}
                  onClick={() => setShowUnlocked("unlocked")}
                >
                  Unlocked
                </button>
                <button
                  className={showUnlocked === "locked" ? "active" : ""}
                  onClick={() => setShowUnlocked("locked")}
                >
                  Locked
                </button>
              </div>
            </div>

            <div className="achievement-category-filter">
              {categories.map((item) => (
                <button
                  key={item.value}
                  className={category === item.value ? "active" : ""}
                  onClick={() => setCategory(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {filteredAchievements.length > 0 ? (
              <div className="achievement-grid">
                {filteredAchievements.map((item) => {
                  const Icon = iconMap[item.icon] || Award;

                  return (
                    <article
                      className={`achievement-card ${
                        item.unlocked ? "is-unlocked" : "is-locked"
                      }`}
                      key={item.key}
                    >
                      <div className="achievement-card-top">
                        <div className="achievement-badge-icon">
                          <Icon size={27} />
                        </div>

                        {item.unlocked ? (
                          <span className="achievement-unlocked-label">
                            <Star size={13} /> Unlocked
                          </span>
                        ) : (
                          <LockKeyhole
                            size={17}
                            className="achievement-lock"
                          />
                        )}
                      </div>

                      <h3>{item.title}</h3>
                      <p>{item.description}</p>

                      <div className="achievement-card-xp">
                        <Sparkles size={14} />
                        +{item.xpReward} XP
                      </div>

                      <div className="achievement-progress-label">
                        <span>
                          {item.currentValue} / {item.requirement}
                        </span>
                        <strong>{item.progress}%</strong>
                      </div>

                      <div className="achievement-card-track">
                        <div
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>

                      {item.unlocked && item.unlockedAt && (
                        <span className="achievement-unlocked-date">
                          Unlocked {formatDate(item.unlockedAt)}
                        </span>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="achievement-empty">
                <Award size={30} />
                <p>No achievements match this filter.</p>
              </div>
            )}
          </section>

          <section className="achievement-history-panel">
            <div className="achievement-section-heading">
              <div>
                <h2>XP history</h2>
                <p>Your latest XP rewards from achievements and activities.</p>
              </div>
              <TrendingUp size={21} />
            </div>

            {history.length > 0 ? (
              <div className="xp-history-list">
                {history.map((item) => (
                  <div className="xp-history-item" key={item._id}>
                    <div className="xp-history-icon">
                      <Sparkles size={18} />
                    </div>
                    <div>
                      <strong>{item.reason}</strong>
                      <span>{formatDate(item.createdAt)}</span>
                    </div>
                    <strong className="xp-history-amount">
                      +{item.amount} XP
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="achievement-empty">
                <Sparkles size={28} />
                <p>Your XP rewards will appear here.</p>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
};

export default Achievements;
