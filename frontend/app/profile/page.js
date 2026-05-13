'use client';
import { useState, useEffect } from 'react';
import styles from './Page.module.css';

const SUBJECTS = ['Mathematics', 'Science', 'History', 'English', 'Programming', 'Physics', 'Chemistry', 'Biology', 'General'];
const LEVELS   = ['beginner', 'intermediate', 'advanced'];
const API_URL  = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

export default function ProfilePage() {
  const [form, setForm]       = useState({ name: '', email: '', preferredSubjects: ['General'], learningLevel: 'beginner' });
  const [userId, setUserId]   = useState(null);
  const [status, setStatus]   = useState(null); // { type: 'success'|'error', msg }
  const [loading, setLoading] = useState(false);

  // Load from localStorage (simple persistence)
  useEffect(() => {
    const saved = localStorage.getItem('bb_userId');
    if (saved) {
      setUserId(saved);
      fetch(`${API_URL}/api/users/${saved}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.success) {
            const { name, email, preferredSubjects, learningLevel } = data.data;
            setForm({ name, email, preferredSubjects, learningLevel });
          }
        })
        .catch(() => {});
    }
  }, []);

  const toggleSubject = (s) => {
    setForm((prev) => {
      const has = prev.preferredSubjects.includes(s);
      if (has && prev.preferredSubjects.length === 1) return prev; // keep at least one
      return {
        ...prev,
        preferredSubjects: has
          ? prev.preferredSubjects.filter((x) => x !== s)
          : [...prev.preferredSubjects, s],
      };
    });
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      setStatus({ type: 'error', msg: 'Name and email are required.' });
      return;
    }
    setLoading(true);
    setStatus(null);
    try {
      const method = userId ? 'PUT' : 'POST';
      const url    = userId ? `${API_URL}/api/users/${userId}` : `${API_URL}/api/users`;
      const res    = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        const id = data.data._id;
        setUserId(id);
        localStorage.setItem('bb_userId', id);
        setStatus({ type: 'success', msg: userId ? 'Profile updated!' : 'Profile created!' });
      } else {
        setStatus({ type: 'error', msg: data.message || 'Something went wrong.' });
      }
    } catch {
      setStatus({ type: 'error', msg: 'Could not reach the server.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Your Profile</h1>
        <p className={styles.subtitle}>Personalise your BrainBytes experience</p>
      </div>

      <div className={styles.card}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Account Details</h2>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Full Name</label>
              <input
                placeholder="e.g. Maria Santos"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <input
                type="email"
                placeholder="e.g. maria@school.edu"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
          </div>
        </section>

        <div className={styles.divider} />

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Learning Level</h2>
          <div className={styles.levelRow}>
            {LEVELS.map((l) => (
              <button
                key={l}
                onClick={() => setForm((p) => ({ ...p, learningLevel: l }))}
                className={`${styles.levelBtn} ${form.learningLevel === l ? styles.levelActive : ''}`}
              >
                {l.charAt(0).toUpperCase() + l.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <div className={styles.divider} />

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Preferred Subjects</h2>
          <p className={styles.hint}>Select all that apply — your chat will prioritise these.</p>
          <div className={styles.subjectGrid}>
            {SUBJECTS.map((s) => {
              const active = form.preferredSubjects.includes(s);
              return (
                <button
                  key={s}
                  onClick={() => toggleSubject(s)}
                  className={`${styles.subjectChip} ${active ? styles.subjectActive : ''}`}
                >
                  {active && <span className={styles.tick}>✓</span>}
                  {s}
                </button>
              );
            })}
          </div>
        </section>

        {status && (
          <div className={`${styles.alert} ${status.type === 'success' ? styles.alertSuccess : styles.alertError}`}>
            {status.msg}
          </div>
        )}

        <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
          {loading ? 'Saving…' : userId ? 'Update Profile' : 'Create Profile'}
        </button>
      </div>
    </div>
  );
}