import { useEffect, useState } from "react";
import {
  Trophy,
  Medal,
  Crown,
  RefreshCw,
  Flame,
  Star,
  Users,
  LoaderCircle,
  Award
} from "lucide-react";
import api from "../services/api";

const periods = [
  { label: "All Time", value: "all-time" },
  { label: "This Week", value: "weekly" },
  { label: "This Month", value: "monthly" }
];

const getInitials = (name) =>
  (name || "M")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const Leaderboard = () => {
  const [period, setPeriod] = useState("all-time");
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [totalMembers, setTotalMembers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadLeaderboard = async (selectedPeriod = period, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await api.get("/leaderboard", {
        params: { period: selectedPeriod }
      });

      setLeaderboard(response.data.leaderboard || []);
      setCurrentUser(response.data.currentUser || null);
      setTotalMembers(response.data.totalMembers || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load the leaderboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadLeaderboard(period);
  }, [period]);

  const topThree = leaderboard.slice(0, 3);
  const remainingUsers = leaderboard.slice(3);

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown size={19} />;
    if (rank === 2) return <Medal size={19} />;
    if (rank === 3) return <Trophy size={19} />;
    return <span className="leaderboard-rank-number">{rank}</span>;
  };

  const renderMember = (member, featured = false) => (
    <div
      className={`leaderboard-member ${featured ? "leaderboard-featured" : ""}`}
      key={member.id}
    >
      <div className={`leaderboard-rank rank-${member.rank}`}>
        {getRankIcon(member.rank)}
      </div>

      <div className="leaderboard-avatar">
        {member.avatar ? (
          <img src={member.avatar} alt="" />
        ) : (
          <span>{getInitials(member.name)}</span>
        )}
      </div>

      <div className="leaderboard-member-info">
        <strong>{member.name}</strong>
        <span>
          {member.username ? `@${member.username}` : `Level ${member.level}`}
        </span>
      </div>

      <div className="leaderboard-member-level">
        <Star size={14} />
        <span>Level {member.level}</span>
      </div>

      <div className="leaderboard-member-xp">
        <strong>{member.xp.toLocaleString()}</strong>
        <span>XP</span>
      </div>
    </div>
  );

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header">
        <div>
          <span className="leaderboard-eyebrow">
            <Trophy size={15} />
            COMMUNITY CHALLENGE
          </span>
          <h1>Leaderboard</h1>
          <p>Celebrate progress and see how your training compares.</p>
        </div>

        <button
          className="leaderboard-refresh"
          onClick={() => loadLeaderboard(period, true)}
          disabled={refreshing}
          aria-label="Refresh leaderboard"
        >
          {refreshing ? (
            <LoaderCircle className="spin" size={18} />
          ) : (
            <RefreshCw size={18} />
          )}
          Refresh
        </button>
      </div>

      <div className="leaderboard-controls">
        <div className="leaderboard-periods">
          {periods.map((item) => (
            <button
              key={item.value}
              className={period === item.value ? "active" : ""}
              onClick={() => setPeriod(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="leaderboard-member-count">
          <Users size={16} />
          {totalMembers.toLocaleString()} members
        </div>
      </div>

      {error && (
        <div className="leaderboard-error">
          {error}
          <button onClick={() => loadLeaderboard(period)}>Try again</button>
        </div>
      )}

      {loading ? (
        <div className="leaderboard-loading">
          <LoaderCircle className="spin" size={28} />
          <span>Loading rankings...</span>
        </div>
      ) : (
        <>
          {topThree.length > 0 && (
            <section className="leaderboard-podium-section">
              <div className="leaderboard-section-heading">
                <div>
                  <h2>Top performers</h2>
                  <p>Members leading this ranking period</p>
                </div>
                <Trophy size={23} />
              </div>

              <div className="leaderboard-podium">
                {[topThree[1], topThree[0], topThree[2]]
                  .filter(Boolean)
                  .map((member) => (
                    <div
                      className={`leaderboard-podium-card podium-${member.rank}`}
                      key={member.id}
                    >
                      <div className="podium-medal">
                        {member.rank === 1 ? (
                          <Crown size={22} />
                        ) : member.rank === 2 ? (
                          <Medal size={21} />
                        ) : (
                          <Trophy size={21} />
                        )}
                      </div>

                      <div className="podium-avatar">
                        {member.avatar ? (
                          <img src={member.avatar} alt="" />
                        ) : (
                          <span>{getInitials(member.name)}</span>
                        )}
                      </div>

                      <strong className="podium-name">{member.name}</strong>
                      <span className="podium-level">
                        Level {member.level}
                      </span>
                      <div className="podium-xp">
                        {member.xp.toLocaleString()} XP
                      </div>
                      <div className="podium-base">
                        #{member.rank}
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          <section className="leaderboard-list-section">
            <div className="leaderboard-section-heading">
              <div>
                <h2>Rankings</h2>
                <p>Top 100 members for this period</p>
              </div>
              <Award size={23} />
            </div>

            {leaderboard.length === 0 ? (
              <div className="leaderboard-empty">
                <Trophy size={35} />
                <h3>No rankings yet</h3>
                <p>Complete workouts and earn XP to appear here.</p>
              </div>
            ) : (
              <div className="leaderboard-list">
                {remainingUsers.map((member) => renderMember(member))}
              </div>
            )}
          </section>

          {currentUser && (
            <section className="leaderboard-your-rank">
              <div className="your-rank-icon">
                <Flame size={21} />
              </div>

              <div className="your-rank-info">
                <span>Your position</span>
                <strong>
                  {currentUser.rank <= 100
                    ? `#${currentUser.rank}`
                    : `#${currentUser.rank} — outside top 100`}
                </strong>
              </div>

              <div className="your-rank-xp">
                <strong>{currentUser.xp.toLocaleString()}</strong>
                <span>XP</span>
              </div>
            </section>
          )}

          {!currentUser && (
            <div className="leaderboard-empty">
              <Users size={30} />
              <p>Your account is not included in this member leaderboard.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Leaderboard;