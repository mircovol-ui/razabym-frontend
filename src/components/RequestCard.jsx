// src/components/RequestCard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function RequestCard({ req }) {
  const navigate = useNavigate();

  return (
    <div
      className="mini-bacheca"
      onClick={() => navigate(`/cerco/${req._id}`)}
      style={{ cursor: "pointer" }}
    >
      <div className="mini-bacheca__title">{req.title}</div>
      <div className="mini-bacheca__desc">{req.description}</div>
      <div className="mini-bacheca__owner">di: {req.owner}</div>
    </div>
  );
}
