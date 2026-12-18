import {
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  X,
  BriefcaseBusiness,
  Building2,
  MapPin,
  CalendarDays,
  FileText,
  Pencil,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Sparkles,
  ChartNoAxesCombined,
  AlignLeft,
  Type,
  Minus,
  Plus,
  CheckCircle2,
  ArrowRight,
  Target,
} from "lucide-react";

import { motion as Motion } from "framer-motion";


function ViewJob({ job, onClose, onEdit }) {

  const navigate = useNavigate();

  const dialogRef = useRef(null);

  const copyTimerRef = useRef(null);


  // Preview controls

  const [fullscreen, setFullscreen] = useState(false);

  const [fontSize, setFontSize] = useState(15);

  const [copied, setCopied] = useState(false);

  const [copyError, setCopyError] = useState("");


  // Job description

  const description = job.description || "";


  // Open preview dialog

  useEffect(() => {

    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    if (dialog && !dialog.open) {

      dialog.showModal();

    }

    document.body.style.overflow = "hidden";

    return () => {

      dialog?.close();

      document.body.style.overflow =
        previousOverflow;

      clearTimeout(copyTimerRef.current);

    };

  }, []);


  // Format saved date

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


  // Company initials

  const getCompanyInitials = (company) => {

    if (!company?.trim()) return "";

    return company
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  };

  const companyInitials =
    getCompanyInitials(job.company_name);


  // Word count

  const wordCount = useMemo(() => {

    if (!description.trim()) return 0;

    return description.trim().split(/\s+/).length;

  }, [description]);


  // Character count

  const characterCount = description.length;


  // Copy job description

  const handleCopy = async () => {

    if (!description.trim()) return;

    setCopyError("");

    try {

      await navigator.clipboard.writeText(
        description
      );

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


  // Close preview

  const handleClose = () => {

    dialogRef.current?.close();

    onClose();

  };


  // Edit job

  const handleEdit = () => {

    dialogRef.current?.close();

    onEdit(job);

  };


  // Navigate to AI Assistant

  const handleAIAnalysis = () => {

    handleClose();

    navigate("/assistant", {

      state: {
        jobId: job.id,
      },

    });

  };


  // Navigate to Skill Gap Analysis

  const handleSkillGap = () => {

    handleClose();

    navigate("/skill-gap", {

      state: {
        jobId: job.id,
      },

    });

  };


  return (

    <dialog
      ref={dialogRef}
      aria-labelledby="view-job-title"
      onCancel={(event) => {

        event.preventDefault();

        handleClose();

      }}
      onClick={(event) => {

        if (event.target === event.currentTarget) {

          handleClose();

        }

      }}
      className={`job-preview-dialog ${
        fullscreen ? "job-preview-fullscreen" : ""
      }`}
    >


      {/* Premium job preview styling */}

      <style>{`

        .job-preview-dialog {
          position: fixed;

          inset: 0;

          margin: auto;

          width: min(1050px, 94vw);

          height: min(850px, 90dvh);

          max-width: none;

          max-height: none;

          padding: 0;

          border: none;

          border-radius: 24px;

          background: #eef1f8;

          color: #172033;

          overflow: hidden;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;

          box-shadow:
            0 30px 90px rgba(15,23,42,0.35);

          transition:
            width 0.25s ease,
            height 0.25s ease,
            border-radius 0.25s ease;
        }

        .job-preview-dialog::backdrop {
          background: rgba(15,23,42,0.62);

          backdrop-filter: blur(7px);
        }

        .job-preview-dialog.job-preview-fullscreen {
          width: 100%;

          height: 100dvh;

          border-radius: 0;
        }

        .job-preview-container {
          display: flex;

          flex-direction: column;

          width: 100%;

          height: 100%;

          overflow: hidden;
        }

        .job-preview-dialog button {
          cursor: pointer;

          transition: all 0.22s ease;
        }

        .job-preview-dialog button:disabled {
          cursor: not-allowed;

          opacity: 0.60;
        }

        .job-preview-dialog button:focus-visible {
          outline: 3px solid #a78bfa;

          outline-offset: 3px;
        }

        .job-preview-dialog svg {
          flex-shrink: 0;
        }


        /* Premium header */

        .job-preview-header {
          position: relative;

          isolation: isolate;

          overflow: hidden;

          display: flex;

          align-items: flex-start;

          justify-content: space-between;

          gap: 20px;

          flex-shrink: 0;

          padding: 26px 30px;

          background: linear-gradient(
            115deg,
            #21184e,
            #4926a5,
            #6d36dc,
            #4f46e5
          );

          color: white;
        }

        .job-preview-header::before {
          content: "";

          position: absolute;

          width: 300px;

          height: 300px;

          right: -90px;

          top: -200px;

          border-radius: 50%;

          background: #ffffff10;

          z-index: -1;
        }

        .job-preview-waves {
          position: absolute;

          width: 45%;

          height: 100%;

          right: 0;

          bottom: 0;

          opacity: 0.4;

          pointer-events: none;

          z-index: -1;
        }

        .job-preview-header-left {
          display: flex;

          align-items: flex-start;

          gap: 18px;

          min-width: 0;

          flex: 1;
        }

        .job-preview-avatar {
          width: 64px;

          height: 64px;

          display: flex;

          align-items: center;

          justify-content: center;

          flex-shrink: 0;

          color: white;

          background: #ffffff20;

          backdrop-filter: blur(10px);

          border: 1px solid #ffffff40;

          border-radius: 19px;

          font-size: 23px;

          font-weight: 750;

          letter-spacing: -0.5px;
        }

        .job-preview-heading {
          min-width: 0;

          flex: 1;
        }

        .job-preview-label {
          display: inline-flex;

          align-items: center;

          gap: 7px;

          font-size: 11px;

          font-weight: 600;

          letter-spacing: 1.3px;

          text-transform: uppercase;

          color: #ddd6fe;
        }

        .job-preview-title {
          margin-top: 6px;

          font-size: 25px;

          font-weight: 750;

          letter-spacing: -0.7px;

          line-height: 1.3;

          color: white;

          overflow-wrap: anywhere;

          max-height: 15dvh;

          overflow-y: auto;
        }

        .job-preview-meta {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 10px;

          margin-top: 15px;
        }

        .job-preview-meta-item {
          display: inline-flex;

          align-items: center;

          gap: 7px;

          padding: 7px 11px;

          background: #ffffff15;

          border: 1px solid #ffffff25;

          border-radius: 9px;

          font-size: 12px;

          font-weight: 500;

          color: #f1edff;

          max-width: 100%;

          overflow-wrap: anywhere;
        }


        /* Header buttons */

        .job-preview-header-actions {
          display: flex;

          align-items: center;

          gap: 10px;

          flex-shrink: 0;
        }

        .job-preview-icon-btn {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 41px;

          height: 41px;

          background: #ffffff20;

          border: 1px solid #ffffff35;

          color: white;

          border-radius: 12px;
        }

        .job-preview-icon-btn:hover {
          background: #ffffff35;

          transform: translateY(-2px);
        }

        .job-preview-close-icon:hover {
          background: #dc2626;

          border-color: #dc2626;
        }


        /* Toolbar */

        .job-preview-toolbar {
          display: flex;

          align-items: center;

          justify-content: space-between;

          flex-wrap: wrap;

          gap: 15px;

          padding: 15px 28px;

          background: white;

          flex-shrink: 0;

          border-bottom: 1px solid #dfe3ee;
        }

        .job-preview-statistics {
          display: flex;

          align-items: center;

          gap: 10px;

          flex-wrap: wrap;
        }

        .job-preview-stat {
          display: inline-flex;

          align-items: center;

          gap: 7px;

          padding: 9px 12px;

          border-radius: 10px;

          font-size: 12px;

          font-weight: 600;

          white-space: nowrap;
        }

        .job-preview-words {
          background: #f5f3ff;

          border: 1px solid #ede9fe;

          color: #6d28d9;
        }

        .job-preview-characters {
          background: #eff6ff;

          border: 1px solid #dbeafe;

          color: #1d4ed8;
        }

        .job-preview-saved {
          background: #ecfdf5;

          border: 1px solid #d1fae5;

          color: #047857;
        }


        /* Font controls */

        .job-preview-tools {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 12px;
        }

        .job-preview-font-controls {
          display: inline-flex;

          align-items: center;

          gap: 5px;

          padding: 4px;

          background: #f8f9fd;

          border: 1px solid #e2e8f0;

          border-radius: 11px;
        }

        .job-preview-font-btn {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 32px;

          height: 32px;

          border-radius: 8px;

          background: white;

          border: 1px solid #e2e8f0;

          color: #475569;
        }

        .job-preview-font-btn:enabled:hover {
          background: #7c3aed;

          border-color: #7c3aed;

          color: white;
        }

        .job-preview-font-value {
          min-width: 43px;

          text-align: center;

          font-size: 12px;

          font-weight: 600;

          color: #334155;
        }


        /* Copy button */

        .job-preview-copy-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          background: #ede9fe;

          border: 1px solid #ddd6fe;

          padding: 11px 16px;

          border-radius: 11px;

          color: #6d28d9;

          font-size: 13px;

          font-weight: 600;
        }

        .job-preview-copy-btn:enabled:hover {
          background: #7c3aed;

          border-color: #7c3aed;

          color: white;
        }

        .job-preview-copy-btn.copied {
          background: #d1fae5;

          color: #047857;

          border-color: #a7f3d0;
        }

        .job-preview-copy-error {
          background: #fef2f2;

          color: #b91c1c;

          border-bottom: 1px solid #fecaca;

          padding: 11px 25px;

          font-size: 13px;
        }


        /* Reading area */

        .job-preview-content {
          flex: 1;

          min-height: 0;

          overflow-y: auto;

          overscroll-behavior: contain;

          padding: 26px;

          background: #e9edf6;

          scrollbar-width: thin;

          scrollbar-color: #b9b5d9 transparent;
        }

        .job-preview-document {
          max-width: 900px;

          min-height: 100%;

          margin: 0 auto;

          background: white;

          border: 1px solid #dfe3ee;

          border-radius: 16px;

          overflow: hidden;

          box-shadow:
            0 5px 20px rgba(15,23,42,0.055);
        }

        .job-preview-document-accent {
          width: 100%;

          height: 5px;

          background: linear-gradient(
            90deg,
            #7c3aed,
            #6366f1,
            #06b6d4
          );
        }

        .job-preview-document-heading {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 15px;

          padding: 20px 27px;

          border-bottom: 1px solid #edf0f5;
        }

        .job-preview-document-title {
          display: flex;

          align-items: center;

          gap: 12px;

          font-size: 17px;

          font-weight: 700;

          color: #172033;

          letter-spacing: -0.35px;
        }

        .job-preview-document-icon {
          width: 40px;

          height: 40px;

          display: flex;

          align-items: center;

          justify-content: center;

          background: #ede9fe;

          border-radius: 12px;

          color: #7c3aed;
        }

        .job-preview-document-text {
          padding: 27px 32px;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;

          color: #283549;

          white-space: pre-wrap;

          overflow-wrap: anywhere;

          line-height: 1.9;

          user-select: text;

          transition: font-size 0.2s ease;
        }

        .job-preview-document-text::selection {
          background: #ddd6fe;

          color: #4c1d95;
        }


        /* Edit button */

        .job-preview-edit-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          padding: 10px 15px;

          border-radius: 11px;

          color: #2563eb;

          background: #eff6ff;

          border: 1px solid #bfdbfe;

          font-size: 13px;

          font-weight: 600;

          white-space: nowrap;
        }

        .job-preview-edit-btn:hover {
          background: #2563eb;

          border-color: #2563eb;

          color: white;
        }


        /* Empty description */

        .job-preview-empty {
          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          text-align: center;

          padding: 60px 25px;
        }

        .job-preview-empty h3 {
          margin-top: 15px;

          color: #172033;

          font-size: 18px;

          font-weight: 700;
        }

        .job-preview-empty p {
          margin-top: 8px;

          color: #64748b;

          font-size: 14px;
        }


        /* Footer */

        .job-preview-footer {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 15px;

          flex-shrink: 0;

          background: white;

          border-top: 1px solid #dfe3ee;

          padding: 18px 27px;
        }

        .job-preview-footer-left {
          display: flex;

          align-items: center;

          gap: 9px;

          color: #64748b;

          font-size: 13px;

          font-weight: 500;
        }

        .job-preview-footer-actions {
          display: flex;

          align-items: center;

          gap: 12px;
        }

        .job-preview-close-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          background: #f1f5f9;

          border: 1px solid #e2e8f0;

          color: #475569;

          padding: 12px 18px;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 600;
        }

        .job-preview-close-btn:hover {
          background: #e2e8f0;

          color: #172033;
        }

        .job-preview-skill-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          background: #ecfdf5;

          border: 1px solid #a7f3d0;

          color: #047857;

          padding: 12px 18px;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 600;

          white-space: nowrap;
        }

        .job-preview-skill-btn:enabled:hover {
          background: #059669;

          border-color: #059669;

          color: white;
        }

        .job-preview-ai-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          background: linear-gradient(
            120deg,
            #7c3aed,
            #5b3ada,
            #4f46e5
          );

          color: white;

          padding: 13px 20px;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 650;

          white-space: nowrap;

          box-shadow:
            0 4px 13px rgba(109,40,217,0.22);
        }

        .job-preview-ai-btn:enabled:hover {
          transform: translateY(-2px);

          box-shadow:
            0 7px 18px rgba(109,40,217,0.30);
        }


        /* Tablet responsive */

        @media (max-width: 850px) {

          .job-preview-header {
            padding: 22px;
          }

          .job-preview-toolbar {
            padding: 13px 20px;
          }

          .job-preview-content {
            padding: 19px;
          }

          .job-preview-document-text {
            padding: 23px;
          }

          .job-preview-footer-left {
            display: none;
          }

          .job-preview-footer-actions {
            width: 100%;

            justify-content: flex-end;
          }

          .job-preview-saved {
            display: none;
          }

        }


        /* Mobile responsive */

        @media (max-width: 640px) {

          .job-preview-dialog {
            width: 96vw;

            height: 94dvh;

            border-radius: 19px;
          }

          .job-preview-header {
            padding: 18px;

            gap: 10px;
          }

          .job-preview-header-left {
            gap: 11px;
          }

          .job-preview-avatar {
            width: 43px;

            height: 43px;

            border-radius: 13px;

            font-size: 16px;
          }

          .job-preview-title {
            font-size: 18px;
          }

          .job-preview-label {
            font-size: 10px;
          }

          .job-preview-meta {
            gap: 6px;

            margin-top: 10px;
          }

          .job-preview-meta-item {
            font-size: 11px;

            padding: 5px 8px;
          }

          .job-preview-header-actions {
            gap: 5px;
          }

          .job-preview-icon-btn {
            width: 33px;

            height: 33px;

            border-radius: 9px;
          }

          .job-preview-toolbar {
            padding: 12px;

            gap: 10px;
          }

          .job-preview-statistics {
            gap: 8px;
          }

          .job-preview-stat {
            padding: 7px 9px;

            font-size: 11px;
          }

          .job-preview-tools {
            width: 100%;

            justify-content: space-between;

            gap: 8px;
          }

          .job-preview-copy-btn {
            padding: 10px 12px;

            font-size: 12px;
          }

          .job-preview-content {
            padding: 12px;
          }

          .job-preview-document-heading {
            padding: 14px;

            gap: 8px;
          }

          .job-preview-document-title {
            gap: 8px;

            font-size: 15px;
          }

          .job-preview-document-icon {
            width: 34px;

            height: 34px;
          }

          .job-preview-document-text {
            padding: 18px;

            line-height: 1.8;
          }

          .job-preview-edit-btn {
            padding: 9px 11px;
          }

          .job-preview-edit-btn span {
            display: none;
          }

          .job-preview-footer {
            padding: 13px;
          }

          .job-preview-footer-actions {
            gap: 8px;

            flex-wrap: wrap;
          }

          .job-preview-close-btn {
            flex: 1;

            padding: 11px;

            font-size: 12px;
          }

          .job-preview-skill-btn {
            flex: 1;

            padding: 11px;

            font-size: 12px;
          }

          .job-preview-ai-btn {
            flex: 1;

            padding: 12px;

            font-size: 12px;
          }

          .job-preview-ai-btn .ai-arrow {
            display: none;
          }

        }

        @media (max-height: 600px) {

          .job-preview-header {
            padding: 12px 17px;
          }

          .job-preview-avatar {
            width: 40px;

            height: 40px;
          }

          .job-preview-toolbar {
            padding: 8px 15px;
          }

          .job-preview-statistics,
          .job-preview-label {
            display: none;
          }

          .job-preview-meta {
            margin-top: 6px;
          }

          .job-preview-footer {
            padding: 10px 15px;
          }

        }

      `}</style>


      {/* Popup container */}

      <Motion.div
        initial={{
          opacity: 0,
          scale: 0.97,
          y: 12,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        transition={{
          duration: 0.25,
        }}
        className="job-preview-container"
      >


        {/* Premium header */}

        <div className="job-preview-header">


          {/* Decorative background */}

          <svg
            className="job-preview-waves"
            viewBox="0 0 500 200"
            preserveAspectRatio="none"
            aria-hidden="true"
          >

            {Array.from(
              { length: 30 },
              (_, index) => (

                <path
                  key={index}
                  d={`
                    M0 ${180 + index * 2}
                    C185 ${235 - index * 6}
                    210 ${-70 + index * 9}
                    320 ${80 + index * 3}
                    S490 ${110 - index * 8}
                    540 ${-30 + index * 3}
                  `}
                  stroke={
                    index % 4
                      ? "#ddd6fe"
                      : "#67e8f9"
                  }
                  strokeOpacity="0.55"
                  fill="none"
                />

              )
            )}

          </svg>


          {/* Job header information */}

          <div className="job-preview-header-left">


            {/* Company avatar */}

            <div className="job-preview-avatar">

              {companyInitials || (

                <BriefcaseBusiness size={29} />

              )}

            </div>


            <div className="job-preview-heading">

              <div className="job-preview-label">

                <BriefcaseBusiness size={14} />

                Job Opportunity

              </div>


              <h2
                id="view-job-title"
                className="job-preview-title"
              >

                {job.job_title}

              </h2>


              {/* Job information */}

              <div className="job-preview-meta">


                {/* Company */}

                <div className="job-preview-meta-item">

                  <Building2 size={15} />

                  {job.company_name ||
                    "Company not specified"}

                </div>


                {/* Location */}

                <div className="job-preview-meta-item">

                  <MapPin size={15} />

                  {job.location ||
                    "Location not specified"}

                </div>


                {/* Saved date */}

                <div className="job-preview-meta-item">

                  <CalendarDays size={15} />

                  {formatDate(job.created_at)}

                </div>

              </div>

            </div>

          </div>


          {/* Header actions */}

          <div className="job-preview-header-actions">


            {/* Fullscreen */}

            <button
              type="button"
              onClick={() =>
                setFullscreen(!fullscreen)
              }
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
              className="job-preview-icon-btn"
            >

              {fullscreen ? (

                <Minimize2 size={19} />

              ) : (

                <Maximize2 size={19} />

              )}

            </button>


            {/* Close */}

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close job preview"
              title="Close"
              className="job-preview-icon-btn
                job-preview-close-icon"
            >

              <X size={21} />

            </button>

          </div>

        </div>


        {/* Toolbar */}

        <div className="job-preview-toolbar">


          {/* Statistics */}

          <div className="job-preview-statistics">


            {/* Words */}

            <div className="job-preview-stat
              job-preview-words">

              <AlignLeft size={15} />

              {wordCount.toLocaleString("en-IN")}

              {" "}words

            </div>


            {/* Characters */}

            <div className="job-preview-stat
              job-preview-characters">

              <Type size={15} />

              {characterCount.toLocaleString("en-IN")}

              {" "}characters

            </div>


            {/* Saved status */}

            <div className="job-preview-stat
              job-preview-saved">

              <CheckCircle2 size={15} />

              Saved

            </div>

          </div>


          {/* Reading controls */}

          <div className="job-preview-tools">


            {/* Font controls */}

            <div className="job-preview-font-controls">

              <button
                type="button"
                onClick={decreaseFont}
                disabled={fontSize <= 12}
                aria-label="Decrease font size"
                title="Decrease font size"
                className="job-preview-font-btn"
              >

                <Minus size={16} />

              </button>


              <span className="job-preview-font-value">

                {fontSize}px

              </span>


              <button
                type="button"
                onClick={increaseFont}
                disabled={fontSize >= 24}
                aria-label="Increase font size"
                title="Increase font size"
                className="job-preview-font-btn"
              >

                <Plus size={16} />

              </button>

            </div>


            {/* Copy description */}

            <button
              type="button"
              onClick={handleCopy}
              disabled={!description.trim()}
              className={`job-preview-copy-btn ${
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


        {/* Copy error */}

        {copyError && (

          <div
            role="alert"
            className="job-preview-copy-error"
          >

            {copyError}

          </div>

        )}


        {/* Job description content */}

        <div className="job-preview-content">

          <div className="job-preview-document">


            {/* Document accent */}

            <div className="job-preview-document-accent" />


            {/* Document header */}

            <div className="job-preview-document-heading">


              <div className="job-preview-document-title">

                <div className="job-preview-document-icon">

                  <FileText size={21} />

                </div>

                Job Description

              </div>


              {/* Edit job */}

              <button
                type="button"
                onClick={handleEdit}
                className="job-preview-edit-btn"
                aria-label="Edit job"
                title="Edit job"
              >

                <Pencil size={17} />

                <span>Edit Job</span>

              </button>

            </div>


            {/* Description text */}

            {description.trim() ? (

              <div
                className="job-preview-document-text"
                style={{
                  fontSize: `${fontSize}px`,
                }}
              >

                {description}

              </div>

            ) : (

              <div className="job-preview-empty">

                <FileText
                  size={45}
                  color="#8b5cf6"
                />

                <h3>No description available</h3>

                <p>

                  Edit this job to add a complete
                  description and requirements.

                </p>

              </div>

            )}

          </div>

        </div>


        {/* Footer */}

        <div className="job-preview-footer">


          <div className="job-preview-footer-left">

            <Target
              size={18}
              color="#7c3aed"
            />

            Explore your career fit

          </div>


          <div className="job-preview-footer-actions">


            {/* Close */}

            <button
              type="button"
              onClick={handleClose}
              className="job-preview-close-btn"
            >

              <X size={17} />

              Close

            </button>


            {/* Skill gap analysis */}

            <button
              type="button"
              onClick={handleSkillGap}
              disabled={!description.trim()}
              className="job-preview-skill-btn"
            >

              <ChartNoAxesCombined size={18} />

              Skill Gap

            </button>


            {/* AI Assistant */}

            <button
              type="button"
              onClick={handleAIAnalysis}
              disabled={!description.trim()}
              className="job-preview-ai-btn"
            >

              <Sparkles size={18} />

              Ask AI

              <ArrowRight
                size={16}
                className="ai-arrow"
              />

            </button>

          </div>

        </div>

      </Motion.div>

    </dialog>

  );
}

export default ViewJob;