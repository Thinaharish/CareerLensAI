import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Trash2,
  LoaderCircle,
  X,
  FileText,
  CalendarDays,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";

import { motion as Motion } from "framer-motion";

import api from "../services/api";


function DeleteResume({
  resume,
  onClose,
  onDeleted,
}) {

  const dialogRef = useRef(null);

  const cancelButtonRef = useRef(null);

  const deletingRef = useRef(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  // Open confirmation dialog

  useEffect(() => {

    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    if (dialog && !dialog.open) {

      dialog.showModal();

    }

    document.body.style.overflow = "hidden";

    cancelButtonRef.current?.focus();

    return () => {

      dialog?.close();

      document.body.style.overflow =
        previousOverflow;

    };

  }, []);


  // Format uploaded date

  const formatDate = (date) => {

    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {

      return "Date unavailable";

    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );

  };


  // Identify document format

  const getFileType = () => {

    const fileName = String(
      resume.file ||
      resume.file_name ||
      resume.original_filename ||
      resume.title ||
      ""
    )
      .split("?")[0]
      .toLowerCase();

    if (fileName.endsWith(".pdf")) {

      return {
        name: "PDF",
        color: "#dc2626",
        background: "#fee2e2",
      };

    }

    if (
      fileName.endsWith(".docx") ||
      fileName.endsWith(".doc")
    ) {

      return {
        name: "DOCX",
        color: "#2563eb",
        background: "#dbeafe",
      };

    }

    if (fileName.endsWith(".txt")) {

      return {
        name: "TXT",
        color: "#047857",
        background: "#d1fae5",
      };

    }

    return {
      name: "Document",
      color: "#7c3aed",
      background: "#ede9fe",
    };

  };


  const fileType = getFileType();


  // Close confirmation popup

  const handleClose = () => {

    if (deletingRef.current) return;

    dialogRef.current?.close();

    onClose();

  };


  // Delete resume

  const handleDelete = async () => {

    if (deletingRef.current) return;

    deletingRef.current = true;

    setLoading(true);

    setError("");

    try {

      await api.delete(
        `resumes/${resume.id}/`,
        {
          requiresAuth: true,
        }
      );

    } catch (error) {

      const message =
        error.response?.data?.detail;

      setError(
        typeof message === "string"
          ? message
          : "Unable to delete resume. Please try again."
      );

      deletingRef.current = false;

      setLoading(false);

      return;

    }

    onDeleted(resume);

  };


  return (

    <dialog
      ref={dialogRef}
      aria-labelledby="delete-resume-title"
      aria-describedby="delete-resume-description"
      className="delete-resume-dialog"
      onCancel={(event) => {

        event.preventDefault();

        handleClose();

      }}
      onClick={(event) => {

        if (event.target === event.currentTarget) {

          handleClose();

        }

      }}
    >


      {/* Premium delete popup styling */}

      <style>{`

        .delete-resume-dialog {
          position: fixed;

          inset: 0;

          margin: auto;

          width: min(480px, 92vw);

          max-height: 92dvh;

          padding: 0;

          background: white;

          border: none;

          border-radius: 24px;

          overflow: auto;

          color: #172033;

          box-shadow:
            0 30px 90px rgba(15, 23, 42, 0.30);

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;
        }

        .delete-resume-dialog::backdrop {
          background: rgba(15, 23, 42, 0.60);

          backdrop-filter: blur(7px);
        }

        .delete-resume-dialog button {
          cursor: pointer;

          transition: all 0.22s ease;
        }

        .delete-resume-dialog button:disabled {
          cursor: not-allowed;

          opacity: 0.65;
        }

        .delete-resume-dialog button:focus-visible {
          outline: 3px solid #a78bfa;

          outline-offset: 3px;
        }

        .delete-resume-dialog svg {
          flex-shrink: 0;
        }


        /* Main container */

        .delete-popup-container {
          position: relative;

          overflow: hidden;

          background: white;

          border-radius: 24px;
        }


        /* Top accent */

        .delete-popup-accent {
          height: 5px;

          width: 100%;

          background: linear-gradient(
            90deg,
            #f97316,
            #ef4444,
            #e11d48
          );
        }


        /* Header */

        .delete-popup-header {
          position: relative;

          display: flex;

          align-items: center;

          justify-content: center;

          padding: 32px 25px 23px;

          background: linear-gradient(
            180deg,
            #fff1f2,
            #fff7f7,
            #ffffff
          );
        }

        .delete-popup-close {
          position: absolute;

          top: 16px;

          right: 17px;

          display: flex;

          align-items: center;

          justify-content: center;

          width: 36px;

          height: 36px;

          border-radius: 11px;

          background: white;

          border: 1px solid #e2e8f0;

          color: #64748b;
        }

        .delete-popup-close:enabled:hover {
          color: #dc2626;

          background: #fee2e2;

          border-color: #fecaca;
        }


        /* Warning icon */

        .delete-icon-outer {
          position: relative;

          display: flex;

          align-items: center;

          justify-content: center;

          width: 91px;

          height: 91px;

          border-radius: 50%;

          background: #fee2e2;

          border: 1px solid #fecaca;
        }

        .delete-icon-inner {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 66px;

          height: 66px;

          border-radius: 50%;

          background: linear-gradient(
            135deg,
            #fb7185,
            #ef4444,
            #dc2626
          );

          color: white;

          box-shadow:
            0 8px 20px rgba(220, 38, 38, 0.24);
        }


        /* Popup body */

        .delete-popup-body {
          padding: 0 28px 28px;
        }

        .delete-popup-title {
          color: #172033;

          font-size: 24px;

          font-weight: 750;

          letter-spacing: -0.65px;

          line-height: 1.3;

          text-align: center;
        }

        .delete-popup-description {
          color: #64748b;

          margin-top: 10px;

          font-size: 14px;

          line-height: 1.7;

          text-align: center;
        }


        /* Resume information card */

        .delete-document-card {
          display: flex;

          align-items: center;

          gap: 14px;

          margin-top: 23px;

          padding: 17px;

          border-radius: 16px;

          border: 1px solid #e2e8f0;

          background: #f8f9fd;
        }

        .delete-document-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 50px;

          height: 50px;

          flex-shrink: 0;

          border-radius: 14px;
        }

        .delete-document-details {
          flex: 1;

          min-width: 0;
        }

        .delete-document-name {
          font-size: 15px;

          font-weight: 650;

          color: #172033;

          overflow-wrap: anywhere;

          line-height: 1.5;
        }

        .delete-document-date {
          display: flex;

          align-items: center;

          gap: 6px;

          margin-top: 6px;

          font-size: 12px;

          color: #64748b;
        }

        .delete-document-format {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          padding: 5px 9px;

          font-size: 11px;

          font-weight: 700;

          border-radius: 7px;

          flex-shrink: 0;
        }


        /* Warning notification */

        .delete-warning {
          display: flex;

          align-items: flex-start;

          gap: 11px;

          margin-top: 16px;

          padding: 15px;

          background: #fff7ed;

          border: 1px solid #fed7aa;

          border-radius: 14px;
        }

        .delete-warning-title {
          font-size: 13px;

          font-weight: 650;

          color: #9a3412;
        }

        .delete-warning-description {
          font-size: 12px;

          color: #9a3412;

          line-height: 1.6;

          margin-top: 4px;
        }


        /* Error notification */

        .delete-error {
          display: flex;

          align-items: flex-start;

          gap: 10px;

          margin-top: 15px;

          padding: 14px;

          border-radius: 12px;

          background: #fef2f2;

          border: 1px solid #fecaca;

          color: #b91c1c;

          font-size: 13px;

          font-weight: 500;

          line-height: 1.6;
        }


        /* Action buttons */

        .delete-popup-actions {
          display: flex;

          align-items: center;

          gap: 13px;

          margin-top: 24px;

          padding-top: 21px;

          border-top: 1px solid #edf0f5;
        }

        .delete-cancel-btn {
          flex: 1;

          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          padding: 13px 18px;

          border-radius: 12px;

          background: #f1f5f9;

          border: 1px solid #e2e8f0;

          color: #334155;

          font-size: 14px;

          font-weight: 600;
        }

        .delete-cancel-btn:enabled:hover {
          background: #e2e8f0;

          color: #172033;

          border-color: #cbd5e1;
        }

        .delete-confirm-btn {
          flex: 1.3;

          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          padding: 14px 18px;

          background: linear-gradient(
            120deg,
            #ef4444,
            #dc2626,
            #be123c
          );

          border-radius: 12px;

          color: white;

          font-size: 14px;

          font-weight: 650;

          white-space: nowrap;

          box-shadow:
            0 5px 14px rgba(220, 38, 38, 0.20);
        }

        .delete-confirm-btn:enabled:hover {
          transform: translateY(-2px);

          box-shadow:
            0 8px 20px rgba(220, 38, 38, 0.30);
        }


        /* Mobile responsive */

        @media (max-width: 500px) {

          .delete-popup-body {
            padding: 0 20px 22px;
          }

          .delete-popup-header {
            padding: 28px 20px 20px;
          }

          .delete-popup-title {
            font-size: 21px;
          }

          .delete-popup-description {
            font-size: 13px;
          }

          .delete-icon-outer {
            width: 80px;

            height: 80px;
          }

          .delete-icon-inner {
            width: 59px;

            height: 59px;
          }

          .delete-document-card {
            padding: 14px;

            gap: 11px;
          }

          .delete-document-icon {
            width: 44px;

            height: 44px;
          }

          .delete-document-name {
            font-size: 14px;
          }

          .delete-popup-actions {
            gap: 10px;
          }

          .delete-cancel-btn,
          .delete-confirm-btn {
            padding: 13px 11px;

            font-size: 13px;
          }

        }

        @media (max-width: 360px) {

          .delete-popup-actions {
            flex-direction: column;
          }

          .delete-cancel-btn,
          .delete-confirm-btn {
            width: 100%;
          }

          .delete-document-format {
            display: none;
          }

        }

        @media (prefers-reduced-motion: reduce) {

          .delete-resume-dialog button {
            transition: none;
          }

        }

      `}</style>


      {/* Popup container */}

      <Motion.div
        initial={{
          opacity: 0,
          scale: 0.94,
          y: 15,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        transition={{
          duration: 0.25,
        }}
        className="delete-popup-container"
      >


        {/* Top gradient accent */}

        <div className="delete-popup-accent" />


        {/* Popup header */}

        <div className="delete-popup-header">


          {/* Close button */}

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close confirmation"
            className="delete-popup-close"
          >

            <X size={19} />

          </button>


          {/* Animated warning icon */}

          <Motion.div
            initial={{
              scale: 0.7,
              opacity: 0,
            }}
            animate={{
              scale: 1,
              opacity: 1,
            }}
            transition={{
              duration: 0.3,
              delay: 0.1,
            }}
            className="delete-icon-outer"
          >

            <div className="delete-icon-inner">

              <Trash2
                size={31}
                strokeWidth={1.9}
              />

            </div>

          </Motion.div>

        </div>


        {/* Popup content */}

        <div className="delete-popup-body">


          {/* Heading */}

          <h2
            id="delete-resume-title"
            className="delete-popup-title"
          >

            Delete this resume?

          </h2>


          <p
            id="delete-resume-description"
            className="delete-popup-description"
          >

            Are you sure you want to remove this
            resume from your CareerLens AI workspace?

          </p>


          {/* Selected resume information */}

          <div className="delete-document-card">


            {/* Document icon */}

            <div
              className="delete-document-icon"
              style={{
                background: fileType.background,
                color: fileType.color,
              }}
            >

              <FileText size={25} />

            </div>


            {/* Resume details */}

            <div className="delete-document-details">

              <p
                className="delete-document-name"
                title={resume.title}
              >

                {resume.title}

              </p>


              <div className="delete-document-date">

                <CalendarDays size={14} />

                {formatDate(resume.uploaded_at)}

              </div>

            </div>


            {/* File format */}

            <span
              className="delete-document-format"
              style={{
                background: fileType.background,
                color: fileType.color,
              }}
            >

              {fileType.name}

            </span>

          </div>


          {/* Warning message */}

          <div className="delete-warning">

            <AlertTriangle
              size={19}
              color="#ea580c"
            />

            <div>

              <p className="delete-warning-title">

                This action cannot be undone.

              </p>

              <p className="delete-warning-description">

                Once deleted, this resume will no longer
                be available in your workspace for
                preview or career analysis.

              </p>

            </div>

          </div>


          {/* Error notification */}

          {error && (

            <Motion.div
              initial={{
                opacity: 0,
                y: -5,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              role="alert"
              className="delete-error"
            >

              <AlertCircle size={18} />

              <span>

                {error}

              </span>

            </Motion.div>

          )}


          {/* Action buttons */}

          <div className="delete-popup-actions">


            {/* Cancel button */}

            <button
              ref={cancelButtonRef}
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="delete-cancel-btn"
            >

              <X size={17} />

              Cancel

            </button>


            {/* Confirm delete button */}

            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="delete-confirm-btn"
            >

              {loading ? (

                <>

                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />

                  Deleting...

                </>

              ) : (

                <>

                  <Trash2 size={18} />

                  Delete Resume

                </>

              )}

            </button>

          </div>

        </div>

      </Motion.div>

    </dialog>

  );
}

export default DeleteResume;