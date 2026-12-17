import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { ROUTES } from '../routes/routes';
import { STARTER_LESSONS, YOUTH_TOPIC } from '../utils/youthLessons';
import '../styles/youth.css';

export const YouthPage = () => {
  const [studies, setStudies] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => {
    api.getStudies()
      .then((data) => setStudies(data.filter((s) => s.topic === YOUTH_TOPIC)))
      .catch((err) => console.error('Failed to load youth studies:', err));
  }, []);

  return (
    <div style={{ paddingTop: '5.5rem' }}>
      <section className="section section-dark" style={{ textAlign: 'center', padding: '5rem 0' }}>
        <div className="container container-narrow">
          <h1 style={{ color: '#FFFFFF', marginBottom: '1rem' }}>Youth Fellowship</h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-light-muted)' }}>
            Bible lessons for teens and young adults who want to grow in Christ together.
          </p>
          <Link to={ROUTES.CONTACT} className="btn btn-gold">Join the youth fellowship</Link>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3">
            {[...studies, ...STARTER_LESSONS].map((lesson) => (
              <div key={lesson.id} className="devotional-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <h3>{lesson.title}</h3>
                <p style={{ color: 'var(--gold-dark)', fontWeight: 600 }}>{lesson.scripture_ref}, {lesson.read_time}</p>
                <p style={{ flexGrow: 1 }}>{lesson.summary}</p>
                <button type="button" className="btn btn-outline-gold btn-sm" onClick={() => setActive(lesson)}>Read lesson</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {active && (
        <div className="modal-overlay" onClick={() => setActive(null)}>
          <div className="modal-content" role="dialog" aria-modal="true" aria-label={active.title} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" aria-label="Close" onClick={() => setActive(null)}>&times;</button>
            <h2>{active.title}</h2>
            <p style={{ color: 'var(--gold-dark)', fontWeight: 600 }}>{active.scripture_ref}</p>
            <div style={{ whiteSpace: 'pre-line', lineHeight: 1.8, color: 'var(--text-dark)', marginBottom: '1.5rem' }}>{active.full_content}</div>
            {active.key_takeaways?.length > 0 && (
              <ul style={{ marginBottom: '1.5rem', paddingLeft: '1.25rem' }}>
                {active.key_takeaways.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            )}
            <button type="button" className="btn btn-navy" onClick={() => setActive(null)}>Close lesson</button>
          </div>
        </div>
      )}
    </div>
  );
};
