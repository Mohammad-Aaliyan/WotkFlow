
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Edit3,
  Trophy,
  Star,
  Dumbbell,
  CalendarDays,
  Award,
  LoaderCircle,
  Target,
  RefreshCw
} from "lucide-react";

import api from "../services/api";

const getArray = (response, key) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [profileResponse, historyResponse, achievementResponse] =
        await Promise.allSettled([
          api.get("/profile"),
          api.get("/personal/workout-history"),
          api.get("/achievements")
        ]);

      if (profileResponse.status === "rejected") {
        throw profileResponse.reason;
      }

      const profileResponseData = profileResponse.value?.data;
      const profileData =
        profileResponseData?.profile ||
        profileResponseData?.data?.profile ||
        profileResponseData?.data ||
        profileResponseData;

      if (!profileData || typeof profileData !== "object") {
        throw new Error("Your profile information was not returned.");
      }

      const historyData =
        historyResponse.status === "fulfilled"
          ? getArray(historyResponse.value, "history")
          : [];

      const achievementData =
        achievementResponse.status === "fulfilled"
          ? getArray(achievementResponse.value, "achievements")
          : [];

      setProfile(profileData);
      setHistory(historyData);
      setAchievements(achievementData);
      setAvatarFailed(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <div className="profile-loading">
        <LoaderCircle className="profile-spinner" size={30} />
        <span>Loading profile...</span>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="profile-error">
        <UserRound size={30} />
        <h2>Profile unavailable</h2>
        <p>{error || "Your profile could not be found."}</p>
        <button type="button" onClick={loadProfile}>
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  const xp = Math.max(0, Number(profile.xp) || 0);
  const level = Math.max(1, Number(profile.level) || 1);
  const currentLevelXP = xp % 500;
  const progress = (currentLevelXP / 500) * 100;

  const completedWorkouts = history.filter((workout) => {
    const completionRate = Number(workout.completionRate) || 0;
    const total = Number(workout.totalExercises) || 0;
    const completed = Number(workout.completedExercises) || 0;

    return completionRate >= 100 || (total > 0 && completed >= total);
  }).length;

  const unlockedAchievements = achievements.filter(
    (item) => item?.unlocked === true || item?.isUnlocked === true
  );

  const displayName = profile.name || "Member";
  const avatar =
    typeof profile.avatar === "string" ? profile.avatar.trim() : "";

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <span className="profile-eyebrow">YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Your fitness journey, progress and achievements.</p>
        </div>

        <Link to="/profile/edit" className="profile-edit-button">
          <Edit3 size={17} />
          Edit Profile
        </Link>
      </div>

      <section className="profile-hero">
        <div className="profile-avatar-large">
          {avatar && !avatarFailed ? (
            <img
              src={avatar}
              alt={displayName}
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <span>{displayName.charAt(0).toUpperCase()}</span>
          )}
        </div>

        <div className="profile-identity">
          <h2>{displayName}</h2>
          <span className="profile-username">
            @{profile.username || "member"}
          </span>

          <div className="profile-tags">
            <span>
              <Star size={14} />
              Level {level}
            </span>
            <span>
              <Target size={14} />
              {profile.fitnessLevel || "Beginner"}
            </span>
          </div>

          <p>{profile.bio || "No profile description added yet."}</p>
        </div>

        <div className="profile-joined">
          <CalendarDays size={17} />
          <span>Member since</span>
          <strong>{formatDate(profile.createdAt)}</strong>
        </div>
      </section>

      <section className="profile-level-card">
        <div className="profile-level-top">
          <div>
            <span>YOUR LEVEL</span>
            <h3>Level {level}</h3>
          </div>

          <div className="profile-total-xp">
            <Trophy size={19} />
            <strong>{xp.toLocaleString()} XP</strong>
          </div>
        </div>

        <div className="profile-progress-track">
          <div
            className="profile-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="profile-progress-footer">
          <span>{currentLevelXP} / 500 XP</span>
          <span>{500 - currentLevelXP} XP to next level</span>
        </div>
      </section>

      <section className="profile-stats-grid">
        <div className="profile-stat-card">
          <div className="profile-stat-icon">
            <Dumbbell size={20} />
          </div>
          <span>Workout sessions</span>
          <strong>{history.length}</strong>
        </div>

        <div className="profile-stat-card">
          <div className="profile-stat-icon">
            <Target size={20} />
          </div>
          <span>Completed workouts</span>
          <strong>{completedWorkouts}</strong>
        </div>

        <div className="profile-stat-card">
          <div className="profile-stat-icon">
            <Award size={20} />
          </div>
          <span>Achievements unlocked</span>
          <strong>{unlockedAchievements.length}</strong>
        </div>
      </section>

      <section className="profile-section">
        <div className="profile-section-heading">
          <div>
            <h2>Achievements</h2>
            <p>Your unlocked milestones</p>
          </div>

          <Link to="/achievements">View all</Link>
        </div>

        {unlockedAchievements.length === 0 ? (
          <div className="profile-empty">
            <Trophy size={28} />
            <p>Your unlocked achievements will appear here.</p>
          </div>
        ) : (
          <div className="profile-achievements">
            {unlockedAchievements.slice(0, 6).map((item, index) => {
              const achievement = item.achievement || item;

              return (
                <div
                  className="profile-achievement"
                  key={item._id || item.key || achievement._id || index}
                >
                  <div className="profile-achievement-icon">
                    <Trophy size={20} />
                  </div>
                  <strong>
                    {item.title || achievement.title || "Achievement"}
                  </strong>
                  <span>
                    {item.description ||
                      achievement.description ||
                      "Milestone unlocked"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="profile-section">
        <div className="profile-section-heading">
          <div>
            <h2>Recent workouts</h2>
            <p>Your latest training sessions</p>
          </div>

          <Link to="/workout-history">View history</Link>
        </div>

        {history.length === 0 ? (
          <div className="profile-empty">
            <Dumbbell size={28} />
            <p>Your completed workout sessions will appear here.</p>
          </div>
        ) : (
          <div className="profile-recent-workouts">
            {history.slice(0, 5).map((workout, index) => (
              <div
                className="profile-recent-workout"
                key={workout._id || workout.id || index}
              >
                <div className="profile-recent-icon">
                  <Dumbbell size={18} />
                </div>

                <div>
                  <strong>
                    {workout.workoutName || workout.name || "Workout session"}
                  </strong>
                  <span>{formatDate(workout.completedAt)}</span>
                </div>

                <span className="profile-workout-completion">
                  {Math.min(
                    100,
                    Math.max(0, Number(workout.completionRate) || 0)
                  )}%
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Profile;
