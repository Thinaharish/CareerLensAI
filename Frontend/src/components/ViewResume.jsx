import {
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  X,
  FileText,
  LoaderCircle,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Sparkles,
  CalendarDays,
  AlignLeft,
  Type,
  Minus,
  Plus,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  ScanText,
} from "lucide-react";

import { motion as Motion } from "framer-motion";

import api from "../services/api";


function ViewResume({ resume, onClose }) {

  const navigate = useNavigate();

  const dialogRef = useRef(null);

  const copyTimerRef = useRef(null);


  // Resume content

  const [content, setContent] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // Preview controls

  const [fullscreen, setFullscreen] = useState(false);

  const [fontSize, setFontSize] = useState(15);

  const [copied, setCopied] = useState(false);

  const [copyError, setCopyError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);


  // Open preview dialog

  useEffect(() => {

    const dialog = dialogRef.current;

    const previousOverflow = document.body.style.overflow;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {

      dialog?.close();

      document.body.style.overflow = previousOverflow;

      clearTimeout(copyTimerRef.current);

    };

  }, []);


  // Fetch resume content

  useEffect(() => {

    const controller = new AbortController();

    const fetchResume = async () => {

      try {

        setLoading(true);

        setError("");

        setContent("");

        const response = await api.get(
          `resumes/${resume.id}/`,
          {
            requiresAuth: true,
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {

          setContent(
            response.data.extracted_text || ""
          );

        }

      } catch {

        if (!controller.signal.aborted) {

          setError(
            "Unable to load resume content. Please try again."
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }
    };

    fetchResume();

    return () => controller.abort();

  }, [resume.id, refreshKey]);


  // Calculate word count

  const wordCount = useMemo(() => {

    if (!content.trim()) return 0;

    return content.trim().split(/\s+/).length;

  }, [content]);


  // Calculate character count

  const characterCount = content.length;


  // Format upload date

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


  // Copy resume text

  const handleCopy = async () => {

    if (!content.trim()) return;

    setCopyError("");

    try {

      await navigator.clipboard.writeText(content);

      setCopied(true);

      clearTimeout(copyTimerRef.current);

      copyTimerRef.current = setTimeout(() => {

        setCopied(false);

      }, 2500);

    } catch {

      setCopied(false);

      setCopyError(
        "Unable to copy automatically. Select the text and press Ctrl + C."
      );

    }

  };


  // Increase font size

  const increaseFont = () => {

    setFontSize((previous) =>
      Math.min(previous + 1, 24)
    );

  };


  // Decrease font size

  const decreaseFont = () => {

    setFontSize((previous) =>
      Math.max(previous - 1, 12)
    );

  };


  // Open AI Assistant

  const handleAIAnalysis = () => {

    onClose();

    navigate("/assistant", {
      state: {
        resumeId: resume.id,
      },
    });

  };


  // Close preview

  const handleClose = () => {

    dialogRef.current?.close();

    onClose();

  };


  return (

    <dialog
      ref={dialogRef}
      onCancel={(event) => {

        event.preventDefault();

        handleClose();

      }}
      onClick={(event) => {

        if (event.target === event.currentTarget) {

          handleClose();

        }

      }}
      aria-labelledby="preview-resume-title"
      className={`resume-preview-dialog ${
        fullscreen ? "preview-fullscreen" : ""
      }`}
    >


      {/* Premium preview styling */}

      <style>{`

        .resume-preview-dialog {
          position: fixed;

          inset: 0;

          margin: auto;

          width: min(1000px, 94vw);

          height: min(850px, 90dvh);

          max-width: none;

          max-height: none;

          border: none;

          padding: 0;

          border-radius: 24px;

          background: #eef1f8;

          overflow: hidden;

          box-shadow:
            0 30px 90px rgba(15, 23, 42, 0.35);

          color: #172033;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;

          transition:
            width 0.25s ease,
            height 0.25s ease,
            border-radius 0.25s ease;
        }

        .resume-preview-dialog::backdrop {
          background: rgba(15, 23, 42, 0.62);

          backdrop-filter: blur(7px);
        }

        .resume-preview-dialog.preview-fullscreen {
          width: 100%;

          height: 100dvh;

          border-radius: 0;
        }

        .resume-preview-container {
          width: 100%;

          height: 100%;

          display: flex;

          flex-direction: column;

          overflow: hidden;
        }

        .resume-preview-dialog button {
          cursor: pointer;

          transition: all 0.2s ease;
        }

        .resume-preview-dialog button:disabled {
          cursor: not-allowed;

          opacity: 0.55;
        }

        .resume-preview-dialog svg {
          flex-shrink: 0;
        }

        .resume-preview-dialog button:focus-visible {
          outline: 3px solid #a78bfa;

          outline-offset: 3px;
        }


        /* Header */

        .preview-header {
          position: relative;

          overflow: hidden;

          flex-shrink: 0;

          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 20px;

          padding: 23px 27px;

          background: linear-gradient(
            115deg,
            #21184e,
            #4926a5,
            #6d36dc,
            #4f46e5
          );

          color: white;
        }

        .preview-header::before {
          content: "";

          position: absolute;

          width: 235px;

          height: 235px;

          right: 50px;

          top: -150px;

          background: #ffffff0d;

          border-radius: 50%;

          pointer-events: none;
        }

        .preview-header::after {
          content: "";

          position: absolute;

          width: 180px;

          height: 180px;

          right: 210px;

          bottom: -145px;

          background: #ffffff0d;

          border-radius: 50%;

          pointer-events: none;
        }

        .preview-header-left {
          position: relative;

          z-index: 2;

          display: flex;

          align-items: center;

          gap: 15px;

          min-width: 0;

          flex: 1;
        }

        .preview-header-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 52px;

          height: 52px;

          flex-shrink: 0;

          background: #ffffff20;

          border: 1px solid #ffffff35;

          border-radius: 15px;

          color: white;
        }

        .preview-title {
          font-size: 20px;

          font-weight: 700;

          letter-spacing: -0.45px;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;

          color: white;
        }

        .preview-subtitle {
          display: flex;

          align-items: center;

          gap: 7px;

          margin-top: 5px;

          color: #e3ddff;

          font-size: 13px;
        }

        .preview-header-actions {
          display: flex;

          align-items: center;

          gap: 10px;

          flex-shrink: 0;

          position: relative;

          z-index: 2;
        }

        .preview-header-button {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 40px;

          height: 40px;

          border-radius: 12px;

          background: #ffffff20;

          border: 1px solid #ffffff30;

          color: white;
        }

        .preview-header-button:hover {
          background: #ffffff35;

          transform: translateY(-2px);
        }

        .preview-close-icon:hover {
          background: #dc2626;

          border-color: #dc2626;
        }


        /* Toolbar */

        .preview-toolbar {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 15px;

          flex-wrap: wrap;

          flex-shrink: 0;

          padding: 15px 25px;

          background: white;

          border-bottom: 1px solid #dfe3ee;

          box-shadow:
            0 2px 8px rgba(15, 23, 42, 0.025);
        }

        .preview-statistics {
          display: flex;

          align-items: center;

          gap: 10px;

          flex-wrap: wrap;
        }

        .preview-stat {
          display: inline-flex;

          align-items: center;

          gap: 7px;

          padding: 8px 12px;

          border-radius: 10px;

          font-size: 12px;

          font-weight: 600;

          white-space: nowrap;
        }

        .preview-word-stat {
          color: #6d28d9;

          background: #f5f3ff;

          border: 1px solid #e9d5ff;
        }

        .preview-character-stat {
          color: #1d4ed8;

          background: #eff6ff;

          border: 1px solid #dbeafe;
        }

        .preview-date-stat {
          color: #475569;

          background: #f1f5f9;

          border: 1px solid #e2e8f0;
        }


        /* Toolbar actions */

        .preview-tools {
          display: flex;

          align-items: center;

          gap: 12px;

          flex-wrap: wrap;
        }

        .preview-font-control {
          display: flex;

          align-items: center;

          gap: 5px;

          padding: 4px;

          border-radius: 11px;

          background: #f8f9fd;

          border: 1px solid #e2e8f0;
        }

        .preview-font-button {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 32px;

          height: 32px;

          border-radius: 8px;

          color: #475569;

          background: white;

          border: 1px solid #e2e8f0;
        }

        .preview-font-button:enabled:hover {
          background: #7c3aed;

          border-color: #7c3aed;

          color: white;
        }

        .preview-font-size {
          font-size: 12px;

          font-weight: 600;

          color: #334155;

          min-width: 42px;

          text-align: center;
        }

        .preview-copy-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          padding: 11px 16px;

          background: #ede9fe;

          border: 1px solid #ddd6fe;

          color: #6d28d9;

          font-size: 13px;

          font-weight: 600;

          border-radius: 11px;
        }

        .preview-copy-button:enabled:hover {
          background: #7c3aed;

          border-color: #7c3aed;

          color: white;
        }

        .preview-copy-button.copied {
          background: #d1fae5;

          border-color: #a7f3d0;

          color: #047857;
        }


        /* Reading area */

        .preview-content-area {
          flex: 1;

          min-height: 0;

          overflow-y: auto;

          padding: 28px;

          background: #e9edf6;

          scrollbar-width: thin;

          scrollbar-color: #b9b5d9 transparent;

          overscroll-behavior: contain;
        }

        .preview-document {
          max-width: 850px;

          margin: 0 auto;

          min-height: 100%;

          background: white;

          border-radius: 12px;

          border: 1px solid #dfe3ee;

          box-shadow:
            0 5px 20px rgba(15, 23, 42, 0.06);

          overflow: hidden;
        }

        .preview-document-accent {
          height: 5px;

          background: linear-gradient(
            90deg,
            #7c3aed,
            #6366f1,
            #06b6d4
          );
        }

        .preview-document-header {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 12px;

          padding: 17px 30px;

          border-bottom: 1px solid #edf0f5;
        }

        .preview-document-label {
          display: inline-flex;

          align-items: center;

          gap: 8px;

          color: #64748b;

          font-size: 12px;

          font-weight: 600;
        }

        .preview-document-badge {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          color: #047857;

          background: #ecfdf5;

          border: 1px solid #d1fae5;

          padding: 6px 11px;

          border-radius: 30px;

          font-size: 11px;

          font-weight: 600;
        }

        .preview-document-text {
          padding: 32px 38px;

          color: #283549;

          white-space: pre-wrap;

          overflow-wrap: anywhere;

          line-height: 1.9;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;

          user-select: text;

          transition: font-size 0.2s ease;
        }

        .preview-document-text::selection {
          background: #ddd6fe;

          color: #4c1d95;
        }


        /* Loading and empty states */

        .preview-empty {
          min-height: 280px;

          height: 100%;

          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          text-align: center;

          padding: 30px;

          background: white;

          border: 1px solid #e2e8f0;

          border-radius: 18px;
        }

        .preview-empty-icon {
          width: 74px;

          height: 74px;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 20px;

          background: #ede9fe;

          color: #7c3aed;
        }

        .preview-empty h3 {
          margin-top: 17px;

          font-size: 18px;

          font-weight: 700;

          color: #172033;
        }

        .preview-empty p {
          margin-top: 8px;

          color: #64748b;

          font-size: 14px;

          line-height: 1.6;
        }

        .preview-retry {
          margin-top: 18px;

          display: inline-flex;

          align-items: center;

          gap: 8px;

          background: #7c3aed;

          color: white;

          padding: 11px 18px;

          border-radius: 11px;

          font-weight: 600;

          font-size: 14px;
        }

        .preview-retry:hover {
          background: #6d28d9;
        }


        /* Footer */

        .preview-footer {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 15px;

          flex-shrink: 0;

          padding: 17px 25px;

          background: white;

          border-top: 1px solid #dfe3ee;
        }

        .preview-footer-info {
          display: flex;

          align-items: center;

          gap: 9px;

          font-size: 12px;

          color: #64748b;
        }

        .preview-footer-actions {
          display: flex;

          align-items: center;

          gap: 12px;
        }

        .preview-close-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          padding: 12px 21px;

          color: #475569;

          background: #f1f5f9;

          border: 1px solid #e2e8f0;

          font-size: 14px;

          font-weight: 600;

          border-radius: 12px;
        }

        .preview-close-button:hover {
          background: #e2e8f0;

          color: #172033;
        }

        .preview-ai-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          padding: 13px 21px;

          background: linear-gradient(
            120deg,
            #7c3aed,
            #5b3ada,
            #4f46e5
          );

          color: white;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 600;

          white-space: nowrap;

          box-shadow:
            0 4px 13px rgba(109, 40, 217, 0.22);
        }

        .preview-ai-button:enabled:hover {
          transform: translateY(-2px);

          box-shadow:
            0 7px 18px rgba(109, 40, 217, 0.3);
        }


        /* Copy error */

        .preview-copy-error {
          padding: 10px 25px;

          flex-shrink: 0;

          background: #fef2f2;

          color: #b91c1c;

          font-size: 13px;

          border-bottom: 1px solid #fecaca;
        }


        /* Tablet responsive */

        @media (max-width: 850px) {

          .preview-toolbar {
            padding: 13px 18px;

            gap: 12px;
          }

          .preview-content-area {
            padding: 20px;
          }

          .preview-document-text {
            padding: 25px;
          }

          .preview-date-stat {
            display: none;
          }

        }


        /* Mobile responsive */

        @media (max-width: 640px) {

          .resume-preview-dialog {
            width: 96vw;

            height: 94dvh;

            border-radius: 18px;
          }

          .preview-header {
            padding: 17px;

            gap: 12px;
          }

          .preview-header-left {
            gap: 10px;
          }

          .preview-header-icon {
            width: 42px;

            height: 42px;

            border-radius: 12px;
          }

          .preview-title {
            font-size: 16px;
          }

          .preview-subtitle {
            font-size: 11px;
          }

          .preview-header-actions {
            gap: 6px;
          }

          .preview-header-button {
            width: 34px;

            height: 34px;
          }

          .preview-toolbar {
            padding: 12px;

            gap: 10px;
          }

          .preview-statistics {
            gap: 8px;
          }

          .preview-stat {
            font-size: 11px;

            padding: 7px 9px;
          }

          .preview-tools {
            width: 100%;

            justify-content: space-between;
          }

          .preview-content-area {
            padding: 12px;
          }

          .preview-document-header {
            padding: 13px 15px;
          }

          .preview-document-text {
            padding: 19px;

            line-height: 1.8;
          }

          .preview-footer {
            padding: 13px;
          }

          .preview-footer-info {
            display: none;
          }

          .preview-footer-actions {
            width: 100%;

            gap: 9px;
          }

          .preview-close-button {
            flex: 1;

            padding: 12px;
          }

          .preview-ai-button {
            flex: 1.5;

            padding: 12px;

            font-size: 13px;
          }

        }

        @media (max-height: 550px) {

          .preview-header {
            padding: 10px 16px;
          }

          .preview-toolbar {
            padding: 8px 14px;
          }

          .preview-footer {
            padding: 10px 14px;
          }

          .preview-statistics {
            display: none;
          }

          .preview-empty {
            min-height: 150px;
          }

        }

      `}</style>


      {/* Preview container */}

      <Motion.div
        initial={{
          opacity: 0,
          scale: 0.97,
        }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
        transition={{
          duration: 0.25,
        }}
        className="resume-preview-container"
      >


        {/* Header */}

        <div className="preview-header">

          <div className="preview-header-left">

            <div className="preview-header-icon">

              <FileText size={27} />

            </div>


            <div className="min-w-0">

              <h2
                id="preview-resume-title"
                className="preview-title"
                title={resume.title}
              >

                {resume.title}

              </h2>

              <p className="preview-subtitle">

                <ScanText size={15} />

                Resume Preview

              </p>

            </div>

          </div>


          {/* Fullscreen and close buttons */}

          <div className="preview-header-actions">

            <button
              onClick={() =>
                setFullscreen(!fullscreen)
              }
              className="preview-header-button"
              aria-label={
                fullscreen
                  ? "Exit full screen"
                  : "Full screen"
              }
              title={
                fullscreen
                  ? "Exit full screen"
                  : "Full screen"
              }
            >

              {fullscreen ? (

                <Minimize2 size={19} />

              ) : (

                <Maximize2 size={19} />

              )}

            </button>


            <button
              onClick={handleClose}
              className="preview-header-button
                preview-close-icon"
              aria-label="Close preview"
              title="Close preview"
            >

              <X size={21} />

            </button>

          </div>

        </div>


        {/* Toolbar */}

        <div className="preview-toolbar">


          {/* Document statistics */}

          <div className="preview-statistics">


            {/* Word count */}

            <div className="preview-stat
              preview-word-stat">

              <AlignLeft size={15} />

              {loading
                ? "..."
                : wordCount.toLocaleString("en-IN")}

              {" "}words

            </div>


            {/* Character count */}

            <div className="preview-stat
              preview-character-stat">

              <Type size={15} />

              {loading
                ? "..."
                : characterCount.toLocaleString("en-IN")}

              {" "}characters

            </div>


            {/* Upload date */}

            <div className="preview-stat
              preview-date-stat">

              <CalendarDays size={15} />

              {formatDate(resume.uploaded_at)}

            </div>

          </div>


          {/* Document controls */}

          <div className="preview-tools">


            {/* Font size control */}

            <div className="preview-font-control">

              <button
                onClick={decreaseFont}
                disabled={fontSize <= 12}
                className="preview-font-button"
                aria-label="Decrease font size"
                title="Decrease font size"
              >

                <Minus size={16} />

              </button>


              <span className="preview-font-size">

                {fontSize}px

              </span>


              <button
                onClick={increaseFont}
                disabled={fontSize >= 24}
                className="preview-font-button"
                aria-label="Increase font size"
                title="Increase font size"
              >

                <Plus size={16} />

              </button>

            </div>


            {/* Copy resume */}

            <button
              onClick={handleCopy}
              disabled={
                loading ||
                !!error ||
                !content.trim()
              }
              className={`preview-copy-button ${
                copied ? "copied" : ""
              }`}
            >

              {copied ? (

                <>

                  <Check size={17} />

                  Copied!

                </>

              ) : (

                <>

                  <Copy size={17} />

                  Copy Text

                </>

              )}

            </button>

          </div>

        </div>


        {/* Clipboard error */}

        {copyError && (

          <div
            role="alert"
            className="preview-copy-error"
          >

            {copyError}

          </div>

        )}


        {/* Resume reading area */}

        <div className="preview-content-area">


          {loading ? (


            /* Loading state */

            <div
              className="preview-empty"
              role="status"
            >

              <div className="preview-empty-icon">

                <LoaderCircle
                  size={37}
                  className="animate-spin"
                />

              </div>

              <h3>Loading your resume</h3>

              <p>

                Preparing your document preview...

              </p>

            </div>


          ) : error ? (


            /* Error state */

            <div className="preview-empty">

              <div
                className="preview-empty-icon"
                style={{
                  background: "#fee2e2",
                  color: "#dc2626",
                }}
              >

                <AlertCircle size={36} />

              </div>

              <h3>Unable to load resume</h3>

              <p role="alert">

                {error}

              </p>

              <button
                className="preview-retry"
                onClick={() =>
                  setRefreshKey(
                    (previous) => previous + 1
                  )
                }
              >

                <RefreshCw size={17} />

                Try again

              </button>

            </div>


          ) : !content.trim() ? (


            /* Empty content */

            <div className="preview-empty">

              <div className="preview-empty-icon">

                <FileText size={36} />

              </div>

              <h3>No text extracted</h3>

              <p>

                We couldn't extract readable text
                from this document. Try uploading
                a text-based PDF, DOCX or TXT file.

              </p>

            </div>


          ) : (


            /* Resume document */

            <div className="preview-document">


              {/* Document accent */}

              <div className="preview-document-accent" />


              {/* Document heading */}

              <div className="preview-document-header">

                <div className="preview-document-label">

                  <FileText size={16} />

                  Extracted resume content

                </div>


                <div className="preview-document-badge">

                  <Check size={14} />

                  Extracted

                </div>

              </div>


              {/* Resume text */}

              <div
                className="preview-document-text"
                style={{
                  fontSize: `${fontSize}px`,
                }}
              >

                {content}

              </div>

            </div>

          )}

        </div>


        {/* Footer */}

        <div className="preview-footer">


          <div className="preview-footer-info">

            <ScanText
              size={17}
              color="#7c3aed"
            />

            Text preview · Original formatting may vary

          </div>


          <div className="preview-footer-actions">


            {/* Close */}

            <button
              onClick={handleClose}
              className="preview-close-button"
            >

              <X size={17} />

              Close

            </button>


            {/* AI analysis */}

            <button
              onClick={handleAIAnalysis}
              disabled={
                loading ||
                !!error ||
                !content.trim()
              }
              className="preview-ai-button"
            >

              <Sparkles size={18} />

              Analyze with AI

              <ArrowRight size={16} />

            </button>

          </div>

        </div>

      </Motion.div>

    </dialog>

  );
}

export default ViewResume;