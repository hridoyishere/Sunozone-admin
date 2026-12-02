import React, { useEffect, useState } from 'react';
import LinesPopup from '../Popup/LineCreate';
import { allLinesApi } from '../Api/All_Apis';
import './Pages.css';

const Lines = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [lines, setLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLines = async () => {
      try {
        const response = await allLinesApi();
        if (!response.success || !Array.isArray(response.data)) {
          throw new Error(response.message || 'The lines response was invalid.');
        }
        setLines(response.data);
      } catch (fetchError) {
        console.error('Error loading lines:', fetchError);
        setError('Unable to load lines. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchLines();
  }, []);

  const handleLineCreated = (newLine) => {
    if (newLine) {
      setLines((currentLines) => [newLine, ...currentLines]);
    }
    setIsPopupOpen(false);
  };

  return (
    <div className="page-container">
      {isPopupOpen && (
        <LinesPopup
          onClose={() => setIsPopupOpen(false)}
          onCreated={handleLineCreated}
        />
      )}

      <div className="page-header">
        <h1>Lines</h1>
        <button className='create-line-btn' onClick={() => setIsPopupOpen(true)}>
          Create Lines
        </button>
      </div>

      <div className="stories-grid">
        {loading && Array.from({ length: 6 }, (_, index) => (
          <div className="line-card-skeleton" key={index} aria-hidden="true">
            <div className="skeleton line-image-skeleton" />
            <div className="skeleton line-title-skeleton" />
            <div className="skeleton line-stats-skeleton" />
            <div className="skeleton line-audio-skeleton" />
          </div>
        ))}
        {!loading && error && <p className="line-error">{error}</p>}
        {!loading && !error && lines.map((line) => (
          <article className="line-card" key={line._id}>
            {line.imageUrl && (
              <img className="line-image" src={line.imageUrl} alt={line.title} />
            )}
            <h2>{line.title}</h2>
            <div className="line-stats">
              <span>Views: {line.status?.views ?? 0}</span>
              <span>Likes: {line.status?.likes ?? 0}</span>
            </div>
            {line.audio && (
              <audio className="line-audio" controls preload="none">
                <source src={line.audio} />
                Your browser does not support audio playback.
              </audio>
            )}
          </article>
        ))}
        {!loading && !error && lines.length === 0 && (
          <p className="line-empty">No lines found.</p>
        )}
      </div>
    </div>
  );
};

export default Lines;