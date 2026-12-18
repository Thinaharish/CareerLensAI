import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Trash2,
  LoaderCircle,
  AlertTriangle,
  AlertCircle,
  X,
  BriefcaseBusiness,
  Building2,
  MapPin,
  CalendarDays,
} from "lucide-react";

import { motion as Motion } from "framer-motion";

import api from "../services/api";


function DeleteJob({ job, onClose, onDeleted }) {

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


  // Generate company initials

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


  // Close popup

  const handleClose = () => {

    if (deletingRef.current) return;

    dialogRef.current?.close();

    onClose();

  };


  // Delete job description

  const handleDelete = async () => {

    if (deletingRef.current) return;

    deletingRef.current = true;

    setLoading(true);

    setError("");

    try {

      await api.delete(
        `jobs/${job.id}/`,
        {
          requiresAuth: true,
        }
      );

    } catch (err) {

      const message =
        err.response?.data?.detail;

      setError(
        typeof message === "string"
          ? message
          : "Unable to delete job. Please try again."
      );

      deletingRef.current = false;

      setLoading(false);

      return;

    }

    onDeleted(job);

  };


  return (

    <dialog
      ref={dialogRef}
      aria-labelledby="delete-job-title"
      aria-describedby="delete-job-description delete-job-warning"
      className="delete-job-dialog"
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

        .delete-job-dialog {
          position: fixed;

          inset: 0;

          margin: auto;

          width: min(500px, 92vw);

          max-height: 92dvh;

          padding: 0;

          background: white;

          border: none;

          border-radius: 24px;

          overflow: auto;

          color: #172033;

          box-shadow:
            0 30px 90px rgba(15,23,42,0.32);

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;
        }

        .delete-job-dialog::backdrop {
          background: rgba(15,23,42,0.60);

          backdrop-filter: blur(7px);
        }

        .delete-job-dialog button {
          cursor: pointer;

          transition: all 0.22s ease;
        }

        .delete-job-dialog button:disabled {
          cursor: not-allowed;

          opacity: 0.65;
        }

        .delete-job-dialog button:focus-visible {
          outline: 3px solid #a78bfa;

          outline-offset: 3px;
        }

        .delete-job-dialog svg {
          flex-shrink: 0;
        }


        /* Popup container */

        .job-delete-container {
          position: relative;

          overflow: hidden;

          background: white;

          border-radius: 24px;
        }


        /* Top accent */

        .job-delete-accent {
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

        .job-delete-header {
          position: relative;

          display: flex;

          align-items: center;

          justify-content: center;

          padding: 32px 25px 22px;

          background: linear-gradient(
            180deg,
            #fff1f2,
            #fff7f7,
            #ffffff
          );
        }

        .job-delete-close {
          position: absolute;

          right: 17px;

          top: 16px;

          width: 36px;

          height: 36px;

          display: flex;

          align-items: center;

          justify-content: center;

          color: #64748b;

          background: white;

          border: 1px solid #e2e8f0;

          border-radius: 11px;
        }

        .job-delete-close:enabled:hover {
          color: #dc2626;

          background: #fee2e2;

          border-color: #fecaca;
        }


        /* Warning icon */

        .job-delete-icon-outer {
          width: 91px;

          height: 91px;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 50%;

          background: #fee2e2;

          border: 1px solid #fecaca;
        }

        .job-delete-icon-inner {
          width: 66px;

          height: 66px;

          display: flex;

          align-items: center;

          justify-content: center;

          background: linear-gradient(
            135deg,
            #fb7185,
            #ef4444,
            #dc2626
          );

          border-radius: 50%;

          color: white;

          box-shadow:
            0 8px 20px rgba(220,38,38,0.24);
        }


        /* Popup body */

        .job-delete-body {
          padding: 0 28px 28px;
        }

        .job-delete-title {
          color: #172033;

          font-size: 24px;

          font-weight: 750;

          letter-spacing: -0.65px;

          line-height: 1.3;

          text-align: center;
        }

        .job-delete-description {
          color: #64748b;

          font-size: 14px;

          line-height: 1.7;

          margin-top: 10px;

          text-align: center;
        }


        /* Job information card */

        .job-delete-card {
          margin-top: 23px;

          padding: 18px;

          border-radius: 16px;

          background: linear-gradient(
            120deg,
            #f8f9fd,
            #f5f3ff
          );

          border: 1px solid #e2e1f2;
        }

        .job-delete-card-header {
          display: flex;

          align-items: center;

          gap: 14px;
        }

        .job-delete-company-avatar {
          width: 53px;

          height: 53px;

          flex-shrink: 0;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 15px;

          background: linear-gradient(
            135deg,
            #ede9fe,
            #e0e7ff
          );

          border: 1px solid #ddd6fe;

          color: #6d28d9;

          font-size: 19px;

          font-weight: 750;

          letter-spacing: -0.4px;
        }

        .job-delete-information {
          min-width: 0;

          flex: 1;
        }

        .job-delete-name {
          color: #172033;

          font-size: 16px;

          font-weight: 700;

          letter-spacing: -0.25px;

          line-height: 1.5;

          overflow-wrap: anywhere;
        }

        .job-delete-company {
          display: flex;

          align-items: center;

          gap: 7px;

          font-size: 13px;

          color: #64748b;

          margin-top: 5px;

          overflow-wrap: anywhere;
        }


        /* Job metadata */

        .job-delete-metadata {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 10px;

          margin-top: 16px;

          padding-top: 15px;

          border-top: 1px solid #e2e8f0;
        }

        .job-delete-location {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          padding: 7px 10px;

          font-size: 12px;

          font-weight: 500;

          background: #eff6ff;

          border: 1px solid #dbeafe;

          color: #1d4ed8;

          border-radius: 9px;

          overflow-wrap: anywhere;

          max-width: 100%;
        }

        .job-delete-date {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          padding: 7px 10px;

          font-size: 12px;

          font-weight: 500;

          background: #f5f3ff;

          border: 1px solid #ddd6fe;

          color: #6d28d9;

          border-radius: 9px;
        }


        /* Warning notification */

        .job-delete-warning {
          display: flex;

          align-items: flex-start;

          gap: 11px;

          padding: 15px;

          margin-top: 16px;

          background: #fff7ed;

          border: 1px solid #fed7aa;

          border-radius: 14px;
        }

        .job-delete-warning-title {
          font-size: 13px;

          font-weight: 650;

          color: #9a3412;
        }

        .job-delete-warning-text {
          color: #9a3412;

          font-size: 12px;

          line-height: 1.65;

          margin-top: 4px;
        }


        /* Error notification */

        .job-delete-error {
          display: flex;

          align-items: flex-start;

          gap: 10px;

          padding: 14px;

          margin-top: 15px;

          background: #fef2f2;

          border: 1px solid #fecaca;

          border-radius: 12px;

          color: #b91c1c;

          font-size: 13px;

          font-weight: 500;

          line-height: 1.6;
        }


        /* Footer buttons */

        .job-delete-actions {
          display: flex;

          align-items: center;

          gap: 13px;

          margin-top: 24px;

          padding-top: 21px;

          border-top: 1px solid #edf0f5;
        }

        .job-delete-cancel-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          flex: 1;

          padding: 13px 18px;

          background: #f1f5f9;

          border: 1px solid #e2e8f0;

          color: #334155;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 600;
        }

        .job-delete-cancel-btn:enabled:hover {
          background: #e2e8f0;

          border-color: #cbd5e1;

          color: #172033;
        }

        .job-delete-confirm-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          flex: 1.3;

          padding: 14px 18px;

          background: linear-gradient(
            120deg,
            #ef4444,
            #dc2626,
            #be123c
          );

          color: white;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 650;

          white-space: nowrap;

          box-shadow:
            0 5px 14px rgba(220,38,38,0.20);
        }

        .job-delete-confirm-btn:enabled:hover {
          transform: translateY(-2px);

          box-shadow:
            0 8px 20px rgba(220,38,38,0.30);
        }


        /* Mobile responsive */

        @media (max-width: 500px) {

          .job-delete-header {
            padding: 27px 20px 19px;
          }

          .job-delete-body {
            padding: 0 20px 22px;
          }

          .job-delete-title {
            font-size: 21px;
          }

          .job-delete-description {
            font-size: 13px;
          }

          .job-delete-icon-outer {
            width: 79px;

            height: 79px;
          }

          .job-delete-icon-inner {
            width: 58px;

            height: 58px;
          }

          .job-delete-card {
            padding: 15px;
          }

          .job-delete-card-header {
            gap: 11px;
          }

          .job-delete-company-avatar {
            width: 45px;

            height: 45px;

            font-size: 16px;
          }

          .job-delete-name {
            font-size: 14px;
          }

          .job-delete-actions {
            gap: 10px;
          }

          .job-delete-confirm-btn,
          .job-delete-cancel-btn {
            padding: 13px 11px;

            font-size: 13px;
          }

        }

        @media (max-width: 360px) {

          .job-delete-actions {
            flex-direction: column;
          }

          .job-delete-confirm-btn,
          .job-delete-cancel-btn {
            width: 100%;
          }

        }

        @media (prefers-reduced-motion: reduce) {

          .delete-job-dialog button {
            transition: none;
          }

        }

      `}</style>


      {/* Main popup container */}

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
        className="job-delete-container"
      >


        {/* Gradient accent */}

        <div className="job-delete-accent" />


        {/* Popup header */}

        <div className="job-delete-header">


          {/* Close button */}

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="job-delete-close"
            aria-label="Close confirmation"
            title="Close"
          >

            <X size={19} />

          </button>


          {/* Animated delete icon */}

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
            className="job-delete-icon-outer"
          >

            <div className="job-delete-icon-inner">

              <Trash2
                size={31}
                strokeWidth={1.9}
              />

            </div>

          </Motion.div>

        </div>


        {/* Popup body */}

        <div className="job-delete-body">


          {/* Heading */}

          <h2
            id="delete-job-title"
            className="job-delete-title"
          >

            Delete this job?

          </h2>


          <p
            id="delete-job-description"
            className="job-delete-description"
          >

            Are you sure you want to remove this
            job description from your CareerLens AI
            workspace?

          </p>


          {/* Job information */}

          <div className="job-delete-card">


            <div className="job-delete-card-header">


              {/* Company avatar */}

              <div className="job-delete-company-avatar">

                {companyInitials || (

                  <BriefcaseBusiness size={25} />

                )}

              </div>


              {/* Job information */}

              <div className="job-delete-information">

                <h3
                  className="job-delete-name"
                  title={job.job_title}
                >

                  {job.job_title}

                </h3>


                <div className="job-delete-company">

                  <Building2 size={15} />

                  <span>

                    {job.company_name ||
                      "Company not specified"}

                  </span>

                </div>

              </div>

            </div>


            {/* Location and date */}

            <div className="job-delete-metadata">


              <div className="job-delete-location">

                <MapPin size={14} />

                <span>

                  {job.location ||
                    "Location not specified"}

                </span>

              </div>


              <div className="job-delete-date">

                <CalendarDays size={14} />

                {formatDate(job.created_at)}

              </div>

            </div>

          </div>


          {/* Permanent deletion warning */}

          <div
            className="job-delete-warning"
            id="delete-job-warning"
          >

            <AlertTriangle
              size={19}
              color="#ea580c"
            />

            <div>

              <p className="job-delete-warning-title">

                This action cannot be undone.

              </p>

              <p className="job-delete-warning-text">

                Once deleted, this job description
                will no longer be available for
                resume matching, skill gap analysis
                or AI career recommendations.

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
              className="job-delete-error"
            >

              <AlertCircle size={18} />

              <span>{error}</span>

            </Motion.div>

          )}


          {/* Action buttons */}

          <div className="job-delete-actions">


            {/* Cancel */}

            <button
              ref={cancelButtonRef}
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="job-delete-cancel-btn"
            >

              <X size={17} />

              Cancel

            </button>


            {/* Confirm deletion */}

            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="job-delete-confirm-btn"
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

                  Delete Job

                </>

              )}

            </button>

          </div>

        </div>

      </Motion.div>

    </dialog>

  );
}

export default DeleteJob;