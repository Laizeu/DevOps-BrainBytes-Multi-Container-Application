'use client';
import { useState, useEffect } from 'react';
import styles from './Page.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

const SUBJECT_COLORS = {
  Mathematics: '#f0a500', Physics: '#4da6ff', Chemistry: '#ff6b9d',
  Biology: '#2dd4a0', Programming: '#a78bfa', History: '#fb923c',
  English: '#f472b6', Science: '#34d399', General: '#8a91a8',
};

export default function DashboardPage() {
  const [stats, setStats]     = useState(null);
  const [recent, setRecent]   = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem('bb_userId');
    const fetches = [
      fetch(`${API_URL}/api/chat/stats/overview`).then((r) => r.json()),
    ];
    if (userId) {
      fetches.push(
        fetch(`${API_URL}/api/users/${userId}`).then((r) => r.json()),
        fetch(`${API_URL}/api/chat/recent/${userId}?limit=15`).then((r) => r.json()),
      );
    }
    Promise.all(fetches)
      .then(([statsData, userData, recentData]) => {
        if (statsData?.success) setStats(statsData.data);
        if (userData?.success) setProfile(userData.data);
        if (recentData?.success) setRecent(recentData.sessions || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const topSubject = stats?.subjectBreakdown?.[0];
  const totalMsgs  = stats?.totalMessages || 0;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            {profile ? `Hey, ${profile.name.split(' ')[0]} 👋` : 'Dashboard'}
          </h1>
          <p className={styles.subtitle}>Here's your learning activity</p>
        </div>
        {profile && (
          <div className={styles.levelBadge}>{profile.learningLevel}</div>
        )}
      </div>

      {loading ? (
        <div className={styles.loading}>Loading stats…</div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className={styles.statsGrid}>
            <div className="card">
              <div className={styles.statLabel}>Total Questions Asked</div>
              <div className={styles.statValue}>{totalMsgs.toLocaleString()}</div>
            </div>
            <div className="card">
              <div className={styles.statLabel}>Top Subject</div>
              <div className={styles.statValue} style={{ color: SUBJECT_COLORS[topSubject?._id] || 'var(--amber)' }}>
                {topSubject?._id || '—'}
              </div>
              {topSubject && <div className={styles.statSub}>{topSubject.count} questions</div>}
            </div>
            <div className="card">
              <div className={styles.statLabel}>Recent Sessions</div>
              <div className={styles.statValue}>{recent.length}</div>
            </div>
            {profile && (
              <div className="card">
                <div className={styles.statLabel}>Preferred Subjects</div>
                <div className={styles.chips}>
                  {profile.preferredSubjects.map((s) => (
                    <span key={s} className={styles.chip} style={{ borderColor: SUBJECT_COLORS[s] + '55', color: SUBJECT_COLORS[s] }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Subject Breakdown */}
          {stats?.subjectBreakdown?.length > 0 && (
            <div className="card" style={{ marginTop: '20px' }}>
              <h2 className={styles.sectionTitle}>Questions by Subject</h2>
              <div className={styles.bars}>
                {stats.subjectBreakdown.map(({ _id, count }) => {
                  const pct = Math.round((count / totalMsgs) * 100);
                  return (
                    <div key={_id} className={styles.barRow}>
                      <div className={styles.barLabel}>{_id}</div>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.barFill}
                          style={{ width: `${pct}%`, background: SUBJECT_COLORS[_id] || 'var(--amber)' }}
                        />
                      </div>
                      <div className={styles.barCount}>{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sentiment Breakdown */}
          {stats?.sentimentBreakdown?.length > 0 && (
            <div className="card" style={{ marginTop: '20px' }}>
              <h2 className={styles.sectionTitle}>Mood While Studying</h2>
              <div className={styles.sentimentRow}>
                {stats.sentimentBreakdown.map(({ _id, count }) => {
                  const emoji = { neutral: '😐', frustrated: '😕', curious: '🤔', positive: '😊' }[_id];
                  return (
                    <div key={_id} className={styles.sentimentCard}>
                      <div className={styles.sentimentEmoji}>{emoji}</div>
                      <div className={styles.sentimentLabel}>{_id}</div>
                      <div className={styles.sentimentCount}>{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Sessions */}
          {recent.length > 0 && (
            <div className="card" style={{ marginTop: '20px' }}>
              <h2 className={styles.sectionTitle}>Recent Sessions</h2>
              <div className={styles.sessionList}>
                {recent.map((s) => (
                  <div key={s.sessionId} className={styles.sessionRow}>
                    <div className={styles.sessionDot} style={{ background: SUBJECT_COLORS[s.subject] || 'var(--amber)' }} />
                    <div className={styles.sessionInfo}>
                      <span className={styles.sessionSubject}>{s.subject}</span>
                      <span className={styles.sessionDate}>{new Date(s.startedAt).toLocaleDateString()}</span>
                    </div>
                    <span className={styles.sessionMsgs}>{s.messageCount} msgs</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {totalMsgs === 0 && (
            <div className={styles.empty}>
              No activity yet. Head to <a href="/">Chat</a> to get started!
            </div>
          )}
        </>
      )}
    </div>
  );
}