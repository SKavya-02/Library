import React, { useState } from "react";
import axios from "axios";

const ReviewPage = () => {
  const [bookId, setBookId] = useState("");
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(5);

  const token = localStorage.getItem("userToken");

  // Decode JWT to get userId
  let userId = null;
  if (token) {
    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      // Adjust based on how your backend sends claims
      userId = decoded.UserId || decoded.userId || decoded.nameid;
    } catch (err) {
      console.error("Error decoding token", err);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bookId || !feedback.trim()) {
      alert("Please enter Book ID and Feedback before submitting.");
      return;
    }

    try {
      await axios.post(
        "https://localhost:7093/api/Review/add",
        {
          userId: userId,
          bookId: Number(bookId),
          feedback,
          rating: Number(rating),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Review submitted successfully!");
      setBookId("");
      setFeedback("");
      setRating(5);
    } catch (error) {
      console.error("Error adding review:", error);
      alert(error.response?.data || "Failed to submit review.");
    }
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">
        <i className="bi bi-chat-square-text me-2"></i>
        Submit Your Review
      </h2>

      <div className="card shadow-sm p-4">
        <form onSubmit={handleSubmit}>
          {/* Book ID */}
          <div className="mb-3">
            <label className="form-label">Book ID</label>
            <input
              type="number"
              className="form-control"
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              placeholder="Enter Book ID"
              required
            />
          </div>

          {/* Rating */}
          <div className="mb-3">
            <label className="form-label">Rating</label>
            <select
              className="form-select"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              required
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>
                  {r} ⭐
                </option>
              ))}
            </select>
          </div>

          {/* Feedback */}
          <div className="mb-3">
            <label className="form-label">Feedback</label>
            <textarea
              className="form-control"
              rows="4"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Write your feedback here..."
              required
            ></textarea>
          </div>

          <button type="submit" className="btn btn-primary">
            <i className="bi bi-send me-2"></i>Submit Review
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReviewPage;
