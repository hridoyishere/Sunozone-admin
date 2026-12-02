import React, { useState, useEffect } from 'react';
import StoryCreate from '../Popup/StoryCreate';
import StoryEdit from '../Popup/StoryEdit';
import { allStoriesApi } from '../Api/All_Apis';
import ConfirmationPopup from '../Popup/ConfirmPopup';
import './Pages.css';
import './AllStories.css';

const AllStories = () => {
  const [showCreatePopup, setShowCreatePopup] = useState(false);
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [updatedata, setUpdatedata] = useState(null);

  // Simulated data based on your schema
  useEffect(() => {
    const fetchStories = async () => {
      setLoading(true);
      try {
        const data = await allStoriesApi();
        if(data.success) {
          setStories(data.data);
        } else {
          console.error('Failed to fetch stories:', data.message);
        }
      } catch (error) {
        console.error('Error fetching stories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, []);

  const handleEdit = (story) => {
    setSelectedStory(story);
    setShowEditPopup(true);
  };

  const handleDelete = async (storyId) => {
    if (window.confirm('Are you sure you want to delete this story?')) {
      setStories(stories.filter(story => story._id !== storyId));
    }
  };

  const handleStoryCreated = (newStory) => {
    setStories([newStory, ...stories]);
    setShowCreatePopup(false);
  };

  const handleStoryUpdated = (updatedStory) => {
    setStories(stories.map(story => 
      story._id === updatedStory._id ? updatedStory : story
    ));
    setShowEditPopup(false);
    setSelectedStory(null);
  };

  const togglePublishStatus = async (storyId, isPublished,type) => {
    setShowConfirmPopup(true);
    setUpdatedata({storyId, isPublished, type});
  };

  const updateTopStatus = (storyId, period, type, isTop) => {
    setShowConfirmPopup(true);
    setUpdatedata({ storyId, period, type, isTop });
  };

  const handleTopStatusUpdated = ({ storyId, period, isTop }) => {
    setStories((currentStories) => currentStories.map((story) => (
      story._id === storyId
        ? { ...story, isTop: { ...story.isTop, [period]: isTop } }
        : story
    )));
  };

  const updateStats = async (storyId, type, increment = true) => {
    setStories(stories.map(story =>
      story._id === storyId ? {
        ...story,
        status: {
          ...story.status,
          [type]: increment ? story.status[type] + 1 : Math.max(0, story.status[type] - 1)
        }
      } : story
    ));
  };

  // Filter stories
  const filteredStories = stories.filter(story => {
    const matchesSearch = story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (typeof story.writer === 'string' 
                           ? story.writer.toLowerCase().includes(searchTerm.toLowerCase())
                           : story.writer.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'published' && story.isPublished) ||
                         (filterStatus === 'draft' && !story.isPublished);
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const publishedCount = stories.filter((story) => story.isPublished).length;
  const totalViews = stories.reduce((total, story) => total + (Number(story.status?.views) || 0), 0);

  if (loading) {
    return (
      <div className="page-container all-stories-page">
        <div className="page-header stories-page-header">
          <div className="stories-heading">
            <span className="stories-eyebrow">CONTENT MANAGEMENT</span>
            <div className="skeleton stories-heading-skeleton" />
            <div className="skeleton stories-subheading-skeleton" />
          </div>
          <div className="skeleton stories-button-skeleton" />
        </div>
        <div className="table-responsive" aria-label="Loading stories" aria-busy="true">
          <table className="data-table skeleton-table">
            <thead>
              <tr>
                {['Title & Author', 'Image', 'Stats', 'Top Stories', 'Status', 'Created', 'Actions'].map((heading) => (
                  <th key={heading}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }, (_, row) => (
                <tr key={row}>
                  {Array.from({ length: 7 }, (_, column) => (
                    <td key={column}>
                      <div className={`skeleton table-skeleton-block table-skeleton-block-${column}`} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container all-stories-page">
      {showConfirmPopup && (
        <ConfirmationPopup 
          updateData={updatedata}
          isOpen={showConfirmPopup}
          onClose={() => setShowConfirmPopup(false)}
          onSuccess={handleTopStatusUpdated}
          title="Confirm Status Change"
          message="Are you sure you want to toggle the publish status of this story?"
          confirmText="Yes, Toggle"
          cancelText="No, Keep"
          isDanger={true}
        />
      )}
      {showCreatePopup && (
        <StoryCreate 
          onClose={() => setShowCreatePopup(false)}
          onStoryCreated={handleStoryCreated}
        />
      )}
      
      {showEditPopup && selectedStory && (
        <StoryEdit 
          story={selectedStory}
          onClose={() => {
            setShowEditPopup(false);
            setSelectedStory(null);
          }}
          onStoryUpdated={handleStoryUpdated}
        />
      )}

      <div className="page-header stories-page-header">
        <div className="stories-heading">
          <span className="stories-eyebrow">CONTENT MANAGEMENT</span>
          <h1>All Stories</h1>
          <p>Manage, organize, and track your published content.</p>
        </div>
        <button className="create-story-btn" onClick={() => setShowCreatePopup(true)}>
          <span aria-hidden="true">+</span> Create story
        </button>
      </div>

      <section className="stories-summary" aria-label="Story overview">
        <article className="summary-card">
          <span className="summary-label">Total stories</span>
          <strong>{stories.length}</strong>
          <span className="summary-detail">In your library</span>
        </article>
        <article className="summary-card">
          <span className="summary-label">Published</span>
          <strong>{publishedCount}</strong>
          <span className="summary-detail">Available to readers</span>
        </article>
        <article className="summary-card">
          <span className="summary-label">Total views</span>
          <strong>{totalViews.toLocaleString()}</strong>
          <span className="summary-detail">Across all stories</span>
        </article>
      </section>

      <div className="filters-section">
        <div className="stories-toolbar">
          <label className="search-bar">
            <span className="search-icon" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by title or author..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            aria-label="Search stories by title or author"
          />
          </label>
          <div className="stories-result-count">
            Showing <strong>{filteredStories.length}</strong> of {stories.length} stories
          </div>
        </div>
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
            aria-pressed={filterStatus === 'all'}
          >
            All <span>{stories.length}</span>
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'published' ? 'active' : ''}`}
            onClick={() => setFilterStatus('published')}
            aria-pressed={filterStatus === 'published'}
          >
            Published <span>{publishedCount}</span>
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'draft' ? 'active' : ''}`}
            onClick={() => setFilterStatus('draft')}
            aria-pressed={filterStatus === 'draft'}
          >
            Draft <span>{stories.length - publishedCount}</span>
          </button>
        </div>
      </div>

      <div className="table-responsive">
        <table className="data-table stories-table">
          <thead>
            <tr>
              <th>Title & Author</th>
              <th>Image</th>
              <th>Stats</th>
              <th>Top Stories</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStories.map(story => (
              <tr key={story._id}>
                <td className="title-cell">
                  <div className="title-info">
                    <strong className="story-title">{story.title}</strong>
                    <div className="author-name">
                       {typeof story.writer === 'string' ? story.writer : story.writer.name}
                    </div>
                  </div>
                </td>
                <td className="image-cell">
                  {story.imageUrl && (
                    <img src={story.imageUrl} alt={story.title} className="story-image" />
                  )}
                </td>
                <td className="stats-cell">
                  <div className="stats-controls">
                    <div className="stat-item">
                      <span>views {story.status?.views || 0}</span>
                      <button 
                        className="stat-btn"
                        onClick={() => updateStats(story._id, 'views', true)}
                        title="Increase views"
                      >
                        +
                      </button>
                    </div>
                    <div className="stat-item">
                      <span>likes {story.status?.likes || 0}</span>
                      <button 
                        className="stat-btn"
                        onClick={() => updateStats(story._id, 'likes', true)}
                        title="Increase likes"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </td>
                <td className="top-cell">
                  <div className="top-controls">
                    <label className="top-checkbox">
                      <input
                        type="checkbox"
                        checked={story.isTop?.allTime || false}
                        onChange={(event) => updateTopStatus(story._id, 'allTime', 'checkbox', event.target.checked)}
                      />
                      All Time
                    </label>
                    <label className="top-checkbox">
                      <input
                        type="checkbox"
                        checked={story.isTop?.year || false}
                        onChange={(event) => updateTopStatus(story._id, 'year', 'checkbox', event.target.checked)}
                      />
                      Year
                    </label>
                    <label className="top-checkbox">
                      <input
                        type="checkbox"
                        checked={story.isTop?.month || false}
                        onChange={(event) => updateTopStatus(story._id, 'month', 'checkbox', event.target.checked)}
                      />
                      Month
                    </label>
                    <label className="top-checkbox">
                      <input
                        type="checkbox"
                        checked={story.isTop?.week || false}
                        onChange={(event) => updateTopStatus(story._id, 'week', 'checkbox', event.target.checked)}
                      />
                      Week
                    </label>
                  </div>
                </td>
                <td>
                  <button 
                    className={`status-toggle ${story.isPublished ? 'published' : 'draft'}`}
                    onClick={() => togglePublishStatus(story._id, story.isPublished,"publish")}
                  >
                    {story.isPublished ? 'Published' : 'Draft'}
                  </button>
                </td>
                <td className="date-cell">
                  {formatDate(story.createdAt)}
                </td>
                <td className="actions-cell">
                  <button 
                    className="action-btn edit-btn" 
                    onClick={() => handleEdit(story)}
                    title="Edit Story"
                  >
                    ✏️
                  </button>
                  <button 
                    className="action-btn delete-btn" 
                    onClick={() => handleDelete(story._id)}
                    title="Delete Story"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredStories.length === 0 && (
        <div className="no-results">
          <p>No stories found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default AllStories;