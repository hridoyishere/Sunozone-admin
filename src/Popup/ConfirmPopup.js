import React from "react";
import { useState } from "react";
import "./ConfirmPopup.css";
const API = process.env.REACT_APP_API_URL;

const ConfirmationPopup = ({
  isOpen,
  onClose,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Yes",
  cancelText = "No",
  isDanger = false,
  updateData,
  onSuccess,
}) => {
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);


  if (!isOpen) return null;

  const handleConfirm = async () => {
    console.log("Confirming action with data:", updateData);
    if (updateData.type === "checkbox") {
      setLoading(true);
      try {
        const { storyId, period } = updateData;
        const response = await fetch(
          `${API}/api/admin/stories/top/status/${storyId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ period }),
          },
        );
        const responseData = await response.json();

        if (!response.ok || !responseData.success) {
          setMessageText(
            responseData.message || "Failed to update top status. Please try again.",
          );
          return;
        }

        onSuccess?.(updateData, responseData);
        onClose();
      } catch (error) {
        console.error("Failed to update top status:", error);
        setMessageText("Failed to update top status. Please try again.");
      } finally {
        setLoading(false);
      }
    } else if (updateData.type === "publish") {
      //for updating publish status
    }
  };

  return (
    <div className="confirmation-overlay">
      <div className="confirmation-popup">
        <div className="confirmation-header">
          <h3>{title}</h3>
          <button disabled={loading} 
          className="close-btn" 
          onClick={onClose}>
            ×
          </button>
        </div>

        <div className="confirmation-body">
          <p className="message">{message}</p>
          <p className="failedmessage">{messageText}</p>
        </div>

        <div className="confirmation-footer">
          <button disabled={loading} className="cancel-btn" onClick={onClose}>
            {cancelText}
          </button>
          <button
            disabled={loading}
            className={`confirm-btn ${isDanger ? "danger" : ""}`}
            onClick={() => {
              handleConfirm();
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPopup;
