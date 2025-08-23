import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './CommentsPage.css';

const CommentsPage = () => {
  const { id: candidateId } = useParams();
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const API_URL = `http://localhost:8000/api/candidates/${candidateId}/comments`;

  useEffect(() => {
    fetchComments();
  }, [candidateId]);

  const fetchComments = async () => {
    try {
      const response = await axios.get(API_URL);
      setComments(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch comments:", err);
      setError("Failed to load comments. Please check the backend connection.");
      setLoading(false);
    }
  };

  const handleCreateComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    try {
      await axios.post(API_URL, { comment_text: newCommentText });
      setNewCommentText('');
      fetchComments(); // Refresh comments list
    } catch (err) {
      console.error("Failed to add comment:", err);
      alert("Failed to add comment.");
    }
  };

  if (loading) return <div className="loading">Loading comments...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="comments-container">
      <h1 className="comments-title">Comments for Candidate #{candidateId}</h1>
      
      <div className="add-comment-section">
        <h2 className="section-title">Add a Comment</h2>
        <form onSubmit={handleCreateComment} className="comment-form">
          <textarea
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            placeholder="Write your comment here..."
            required
          />
          <button type="submit" className="comment-submit-btn">Add Comment</button>
        </form>
      </div>

      <div className="comments-list-section">
        <h2 className="section-title">All Comments</h2>
        {comments.length > 0 ? (
          <ul className="comments-list">
            {comments.map(comment => (
              <li key={comment.id} className="comment-item">
                <p className="comment-text">{comment.comment_text}</p>
                <small className="comment-date">
                  Added on: {new Date(comment.created_at).toLocaleString()}
                </small>
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-data">No comments yet. Be the first to add one!</p>
        )}
      </div>
    </div>
  );
};

export default CommentsPage;