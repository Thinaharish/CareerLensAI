import {
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";

import {
  X,
  BriefcaseBusiness,
  Building2,
  MapPin,
  FileText,
  LoaderCircle,
  Save,
  CheckCircle2,
  AlertCircle,
  PencilLine,
  Plus,
  AlignLeft,
  Lightbulb,
} from "lucide-react";

import { motion as Motion } from "framer-motion";

import api from "../services/api";


function JobForm({ job, onClose, onSuccess }) {

  const dialogRef = useRef(null);

  const titleInputRef = useRef(null);

  const submittingRef = useRef(false);

  const isEditing = Boolean(job);


  // Initial form values

  const [formData, setFormData] = useState({

    job_title: job?.job_title ?? "",

    company_name: job?.company_name ?? "",

    location: job?.location ?? "",

    description: job?.description ?? "",

  });


  // Loading and error states

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});


  // Open modal

  useEffect(() => {

    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    if (dialog && !dialog.open) {

      dialog.showModal();

    }

    document.body.style.overflow = "hidden";

    titleInputRef.current?.focus();

    return () => {

      dialog?.close();

      document.body.style.overflow =
        previousOverflow;

    };

  }, []);


  // Character count

  const characterCount =
    formData.description.trim().length;


  // Word count

  const wordCount = useMemo(() => {

    const text = formData.description.trim();

    return text
      ? text.split(/\s+/).length
      : 0;

  }, [formData.description]);


  // Description validation progress

  const descriptionProgress = Math.min(
    (characterCount / 50) * 100,
    100
  );


  const isDescriptionValid =
    characterCount >= 50;


  // Check unsaved changes

  const hasChanges =

    formData.job_title !==
      (job?.job_title ?? "") ||

    formData.company_name !==
      (job?.company_name ?? "") ||

    formData.location !==
      (job?.location ?? "") ||

    formData.description !==
      (job?.description ?? "");


  // Close popup

  const handleClose = () => {

    if (submittingRef.current) return;

    if (hasChanges) {

      const confirmed = window.confirm(
        "You have unsaved changes. Discard these changes?"
      );

      if (!confirmed) return;

    }

    dialogRef.current?.close();

    onClose();

  };


  // Input changes

  const handleChange = (event) => {

    const { name, value } = event.target;

    setFormData((previous) => ({

      ...previous,

      [name]: value,

    }));

    setFieldErrors((previous) => ({

      ...previous,

      [name]: "",

    }));

    setError("");

  };


  // Form validation

  const validateForm = () => {

    const errors = {};

    if (!formData.job_title.trim()) {

      errors.job_title =
        "Job title is required.";

    } else if (
      formData.job_title.trim().length < 3
    ) {

      errors.job_title =
        "Job title must contain at least 3 characters.";

    }

    if (!formData.description.trim()) {

      errors.description =
        "Job description is required.";

    } else if (characterCount < 50) {

      errors.description =
        "Job description must contain at least 50 characters.";

    }

    setFieldErrors(errors);

    return errors;

  };


  // Focus first invalid field

  const focusInvalidField = (errors) => {

    const firstField = Object.keys(errors)[0];

    if (!firstField) return;

    dialogRef.current
      ?.querySelector(`[name="${firstField}"]`)
      ?.focus();

  };


  // Save or update job description

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (submittingRef.current) return;

    const errors = validateForm();

    if (Object.keys(errors).length > 0) {

      focusInvalidField(errors);

      return;

    }

    submittingRef.current = true;

    setLoading(true);

    setError("");

    setFieldErrors({});


    const payload = {

      job_title: formData.job_title.trim(),

      company_name: formData.company_name.trim(),

      location: formData.location.trim(),

      description: formData.description.trim(),

    };


    let response;

    try {

      if (isEditing) {

        response = await api.put(
          `jobs/${job.id}/`,
          payload,
          {
            requiresAuth: true,
          }
        );

      } else {

        response = await api.post(
          "jobs/",
          payload,
          {
            requiresAuth: true,
          }
        );

      }

    } catch (err) {

      const data = err.response?.data;

      const backendErrors = {};

      const fields = [

        "job_title",
        "company_name",
        "location",
        "description",

      ];

      fields.forEach((field) => {

        const value = data?.[field];

        const message = Array.isArray(value)
          ? value[0]
          : value;

        if (typeof message === "string") {

          backendErrors[field] = message;

        }

      });


      if (Object.keys(backendErrors).length > 0) {

        setFieldErrors(backendErrors);

        requestAnimationFrame(() => {

          focusInvalidField(backendErrors);

        });

      } else {

        const message =
          data?.detail ||
          data?.non_field_errors?.[0];

        setError(
          typeof message === "string"
            ? message
            : "Unable to save the job description. Please try again."
        );

      }

      submittingRef.current = false;

      setLoading(false);

      return;

    }

    onSuccess(response.data, isEditing);

  };


  return (

    <dialog
      ref={dialogRef}
      aria-labelledby="job-form-title"
      className="premium-job-dialog"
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


      {/* Premium popup styling */}

      <style>{`

        .premium-job-dialog {
          position: fixed;

          inset: 0;

          margin: auto;

          width: min(760px, 94vw);

          max-width: none;

          max-height: 92dvh;

          padding: 0;

          border: none;

          border-radius: 24px;

          overflow: hidden;

          background: white;

          color: #172033;

          box-shadow:
            0 30px 90px rgba(15,23,42,0.32);

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;
        }

        .premium-job-dialog::backdrop {
          background: rgba(15,23,42,0.60);

          backdrop-filter: blur(7px);
        }

        .premium-job-dialog button {
          cursor: pointer;

          transition: all 0.22s ease;
        }

        .premium-job-dialog button:disabled {
          cursor: not-allowed;

          opacity: 0.65;
        }

        .premium-job-dialog button:focus-visible {
          outline: 3px solid #a78bfa;

          outline-offset: 3px;
        }

        .premium-job-dialog svg {
          flex-shrink: 0;
        }


        /* Main popup container */

        .job-form-container {
          display: flex;

          flex-direction: column;

          max-height: 92dvh;

          overflow: hidden;
        }

        .job-form-element {
          display: flex;

          flex-direction: column;

          min-height: 0;

          flex: 1;

          overflow: hidden;
        }


        /* Gradient header */

        .job-form-header {
          position: relative;

          isolation: isolate;

          overflow: hidden;

          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 18px;

          padding: 25px 28px;

          flex-shrink: 0;

          color: white;

          background: linear-gradient(
            115deg,
            #21184e,
            #4926a5,
            #6d36dc,
            #4f46e5
          );
        }

        .job-form-header::before {
          content: "";

          position: absolute;

          width: 260px;

          height: 260px;

          right: -60px;

          top: -170px;

          border-radius: 50%;

          background: #ffffff10;

          z-index: -1;
        }

        .job-form-waves {
          position: absolute;

          right: 0;

          bottom: 0;

          width: 45%;

          height: 100%;

          opacity: 0.4;

          pointer-events: none;

          z-index: -1;
        }

        .job-form-header-left {
          display: flex;

          align-items: center;

          gap: 16px;

          min-width: 0;
        }

        .job-form-header-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 54px;

          height: 54px;

          flex-shrink: 0;

          color: white;

          border-radius: 16px;

          background: #ffffff20;

          border: 1px solid #ffffff35;
        }

        .job-form-header-title {
          color: white;

          font-size: 22px;

          font-weight: 700;

          letter-spacing: -0.5px;

          line-height: 1.3;
        }

        .job-form-header-description {
          color: #e2dcff;

          font-size: 13px;

          margin-top: 5px;

          line-height: 1.6;
        }

        .job-form-close {
          width: 40px;

          height: 40px;

          display: flex;

          align-items: center;

          justify-content: center;

          flex-shrink: 0;

          border-radius: 12px;

          background: #ffffff20;

          border: 1px solid #ffffff35;

          color: white;
        }

        .job-form-close:enabled:hover {
          background: #dc2626;

          border-color: #dc2626;
        }


        /* Scrollable form body */

        .job-form-body {
          flex: 1;

          min-height: 0;

          overflow-y: auto;

          padding: 25px 28px;

          background: white;

          scrollbar-width: thin;

          scrollbar-color: #c4b5fd transparent;

          overscroll-behavior: contain;
        }

        .job-form-section {
          margin-bottom: 21px;
        }

        .job-form-section:last-child {
          margin-bottom: 0;
        }

        .job-form-section-title {
          display: flex;

          align-items: center;

          gap: 9px;

          font-size: 16px;

          font-weight: 700;

          color: #172033;

          letter-spacing: -0.3px;

          margin-bottom: 18px;
        }

        .job-form-section-number {
          width: 27px;

          height: 27px;

          display: inline-flex;

          align-items: center;

          justify-content: center;

          border-radius: 9px;

          background: #ede9fe;

          color: #6d28d9;

          font-size: 13px;

          font-weight: 700;
        }


        /* Form fields */

        .job-form-field {
          min-width: 0;
        }

        .job-form-label {
          display: flex;

          align-items: center;

          gap: 5px;

          margin-bottom: 9px;

          color: #334155;

          font-size: 14px;

          font-weight: 600;
        }

        .job-form-required {
          color: #dc2626;
        }

        .job-form-optional {
          margin-left: 3px;

          color: #64748b;

          font-size: 11px;

          font-weight: 400;
        }

        .job-input-wrapper {
          display: flex;

          align-items: center;

          gap: 12px;

          padding: 13px 15px;

          border-radius: 12px;

          background: #f8f9fd;

          border: 1px solid #dce1ed;

          color: #7c3aed;

          transition: all 0.2s ease;
        }

        .job-input-wrapper:focus-within {
          background: white;

          border-color: #8b5cf6;

          box-shadow:
            0 0 0 4px #ede9fe;
        }

        .job-input-wrapper.input-error {
          background: #fff7f7;

          border-color: #f87171;
        }

        .job-input-wrapper.input-error:focus-within {
          box-shadow:
            0 0 0 4px #fee2e2;
        }

        .job-input-wrapper input {
          flex: 1;

          width: 100%;

          min-width: 0;

          color: #172033;

          background: transparent;

          border: none;

          outline: none;

          font-size: 14px;

          font-weight: 500;
        }

        .job-input-wrapper input::placeholder {
          color: #8491a7;

          font-weight: 400;
        }

        .job-input-wrapper input:disabled {
          cursor: not-allowed;
        }

        .job-form-two-columns {
          display: grid;

          grid-template-columns:
            repeat(2,minmax(0,1fr));

          gap: 17px;

          margin-top: 18px;
        }


        /* Section divider */

        .job-form-divider {
          height: 1px;

          background: #e8ebf3;

          margin: 23px 0;
        }


        /* Description field */

        .job-description-heading {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 10px;

          margin-bottom: 11px;
        }

        .job-description-heading
        .job-form-section-title {
          margin-bottom: 0;
        }

        .job-description-word-count {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          padding: 6px 10px;

          border-radius: 8px;

          background: #f5f3ff;

          border: 1px solid #ede9fe;

          color: #6d28d9;

          font-size: 12px;

          font-weight: 600;

          white-space: nowrap;
        }

        .job-description-input {
          display: block;

          width: 100%;

          min-height: 170px;

          max-height: 380px;

          resize: vertical;

          padding: 16px;

          color: #172033;

          background: #f8f9fd;

          border: 1px solid #dce1ed;

          border-radius: 14px;

          outline: none;

          font-size: 14px;

          line-height: 1.8;

          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease,
            background 0.2s ease;

          scrollbar-width: thin;

          scrollbar-color: #c4b5fd transparent;
        }

        .job-description-input:focus {
          background: white;

          border-color: #8b5cf6;

          box-shadow:
            0 0 0 4px #ede9fe;
        }

        .job-description-input::placeholder {
          color: #8491a7;
        }

        .job-description-input.input-error {
          border-color: #f87171;

          background: #fff7f7;
        }

        .job-description-input:disabled {
          cursor: not-allowed;
        }


        /* Description progress */

        .job-description-validation {
          margin-top: 12px;
        }

        .job-validation-info {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 10px;

          font-size: 12px;

          color: #64748b;
        }

        .job-validation-success {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          color: #047857;

          font-weight: 600;
        }

        .job-character-count {
          font-weight: 600;

          color: #64748b;

          white-space: nowrap;
        }

        .job-progress-track {
          height: 5px;

          background: #e9edf5;

          border-radius: 30px;

          overflow: hidden;

          margin-top: 9px;
        }

        .job-progress-fill {
          height: 100%;

          border-radius: 30px;

          background: linear-gradient(
            90deg,
            #8b5cf6,
            #6366f1
          );

          transition: width 0.25s ease;
        }

        .job-progress-fill.complete {
          background: linear-gradient(
            90deg,
            #059669,
            #10b981
          );
        }


        /* Career tip */

        .job-form-tip {
          display: flex;

          align-items: flex-start;

          gap: 12px;

          margin-top: 18px;

          padding: 15px;

          background: linear-gradient(
            115deg,
            #f5f3ff,
            #eef2ff
          );

          border: 1px solid #ddd6fe;

          border-radius: 14px;
        }

        .job-form-tip-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 35px;

          height: 35px;

          flex-shrink: 0;

          background: white;

          color: #7c3aed;

          border-radius: 10px;

          box-shadow:
            0 2px 5px #7c3aed10;
        }

        .job-form-tip-title {
          color: #5b21b6;

          font-size: 13px;

          font-weight: 650;
        }

        .job-form-tip-description {
          color: #554b71;

          font-size: 12px;

          line-height: 1.65;

          margin-top: 4px;
        }


        /* Error messages */

        .job-form-error {
          display: flex;

          align-items: flex-start;

          gap: 10px;

          margin-bottom: 19px;

          padding: 14px 16px;

          background: #fef2f2;

          border: 1px solid #fecaca;

          border-radius: 12px;

          color: #b91c1c;

          font-size: 13px;

          font-weight: 500;
        }

        .job-field-error {
          display: flex;

          align-items: flex-start;

          gap: 6px;

          margin-top: 8px;

          color: #dc2626;

          font-size: 12px;

          font-weight: 500;
        }


        /* Fixed footer */

        .job-form-footer {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 18px;

          flex-shrink: 0;

          padding: 18px 28px;

          background: white;

          border-top: 1px solid #e5e7ef;

          box-shadow:
            0 -4px 12px rgba(15,23,42,0.025);
        }

        .job-form-footer-info {
          display: flex;

          align-items: center;

          gap: 7px;

          color: #64748b;

          font-size: 12px;
        }

        .job-form-actions {
          display: flex;

          align-items: center;

          gap: 12px;
        }

        .job-form-cancel {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          padding: 12px 20px;

          background: #f1f5f9;

          border: 1px solid #e2e8f0;

          color: #334155;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 600;
        }

        .job-form-cancel:enabled:hover {
          background: #e2e8f0;

          border-color: #cbd5e1;
        }

        .job-form-save {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          padding: 13px 23px;

          background: linear-gradient(
            120deg,
            #7c3aed,
            #5b3ada,
            #4f46e5
          );

          color: white;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 650;

          white-space: nowrap;

          box-shadow:
            0 5px 15px rgba(109,40,217,0.22);
        }

        .job-form-save:enabled:hover {
          transform: translateY(-2px);

          box-shadow:
            0 8px 19px rgba(109,40,217,0.3);
        }


        /* Small laptop screens */

        @media (max-height: 800px) {

          .job-form-header {
            padding: 18px 24px;
          }

          .job-form-body {
            padding: 20px 24px;
          }

          .job-form-section {
            margin-bottom: 17px;
          }

          .job-form-divider {
            margin: 18px 0;
          }

          .job-description-input {
            min-height: 145px;
          }

          .job-form-footer {
            padding: 14px 24px;
          }

        }


        /* Mobile responsive */

        @media (max-width: 640px) {

          .premium-job-dialog {
            width: 96vw;

            max-height: 95dvh;

            border-radius: 19px;
          }

          .job-form-container {
            max-height: 95dvh;
          }

          .job-form-header {
            padding: 18px 17px;

            gap: 12px;
          }

          .job-form-header-left {
            gap: 11px;
          }

          .job-form-header-icon {
            width: 44px;

            height: 44px;

            border-radius: 12px;
          }

          .job-form-header-title {
            font-size: 17px;
          }

          .job-form-header-description {
            font-size: 11px;
          }

          .job-form-close {
            width: 35px;

            height: 35px;
          }

          .job-form-body {
            padding: 19px 17px;
          }

          .job-form-two-columns {
            grid-template-columns: 1fr;

            gap: 17px;
          }

          .job-form-section-title {
            font-size: 15px;
          }

          .job-description-input {
            min-height: 160px;
          }

          .job-form-footer {
            padding: 14px 17px;
          }

          .job-form-footer-info {
            display: none;
          }

          .job-form-actions {
            width: 100%;

            gap: 10px;
          }

          .job-form-cancel {
            flex: 1;

            padding: 12px;
          }

          .job-form-save {
            flex: 1.3;

            padding: 13px;
          }

        }

        @media (max-height: 500px) {

          .job-form-header {
            padding: 12px 17px;
          }

          .job-form-header-description {
            display: none;
          }

          .job-form-footer {
            padding: 10px 17px;
          }

        }

      `}</style>


      {/* Main popup */}

      <Motion.div
        initial={{
          opacity: 0,
          scale: 0.96,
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
        className="job-form-container"
      >


        {/* Gradient header */}

        <div className="job-form-header">


          {/* Decorative waves */}

          <svg
            className="job-form-waves"
            viewBox="0 0 500 200"
            preserveAspectRatio="none"
            aria-hidden="true"
          >

            {Array.from(
              { length: 28 },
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


          {/* Header information */}

          <div className="job-form-header-left">

            <div className="job-form-header-icon">

              {isEditing ? (

                <PencilLine size={26} />

              ) : (

                <BriefcaseBusiness size={26} />

              )}

            </div>


            <div>

              <h2
                id="job-form-title"
                className="job-form-header-title"
              >

                {isEditing
                  ? "Edit Job Description"
                  : "Add Job Description"}

              </h2>

              <p className="job-form-header-description">

                {isEditing
                  ? "Update your saved role and requirements."
                  : "Save a new opportunity for career analysis."}

              </p>

            </div>

          </div>


          {/* Close button */}

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close job form"
            title="Close"
            className="job-form-close"
          >

            <X size={21} />

          </button>

        </div>


        {/* Job form */}

        <form
          onSubmit={handleSubmit}
          className="job-form-element"
          noValidate
        >


          {/* Scrollable content */}

          <div className="job-form-body">


            {/* General error */}

            {error && (

              <div
                role="alert"
                className="job-form-error"
              >

                <AlertCircle size={19} />

                <span>{error}</span>

              </div>

            )}


            {/* Section 1 - Job information */}

            <section className="job-form-section">

              <div className="job-form-section-title">

                <span className="job-form-section-number">

                  1

                </span>

                Job Information

              </div>


              {/* Job title */}

              <div className="job-form-field">

                <label
                  htmlFor="job_title"
                  className="job-form-label"
                >

                  Job Title

                  <span className="job-form-required">

                    *

                  </span>

                </label>


                <div
                  className={`job-input-wrapper ${
                    fieldErrors.job_title
                      ? "input-error"
                      : ""
                  }`}
                >

                  <BriefcaseBusiness size={19} />

                  <input
                    ref={titleInputRef}
                    id="job_title"
                    name="job_title"
                    type="text"
                    value={formData.job_title}
                    onChange={handleChange}
                    placeholder="e.g. Python Backend Developer"
                    maxLength={255}
                    disabled={loading}
                    required
                    aria-invalid={!!fieldErrors.job_title}
                    aria-describedby={
                      fieldErrors.job_title
                        ? "job-title-error"
                        : undefined
                    }
                  />

                  {formData.job_title.trim().length >= 3 &&
                    !fieldErrors.job_title && (

                      <CheckCircle2
                        size={18}
                        color="#059669"
                      />

                    )}

                </div>


                {fieldErrors.job_title && (

                  <p
                    id="job-title-error"
                    role="alert"
                    className="job-field-error"
                  >

                    <AlertCircle size={14} />

                    {fieldErrors.job_title}

                  </p>

                )}

              </div>


              {/* Company and location */}

              <div className="job-form-two-columns">


                {/* Company name */}

                <div className="job-form-field">

                  <label
                    htmlFor="company_name"
                    className="job-form-label"
                  >

                    Company Name

                    <span className="job-form-optional">

                      (Optional)

                    </span>

                  </label>


                  <div
                    className={`job-input-wrapper ${
                      fieldErrors.company_name
                        ? "input-error"
                        : ""
                    }`}
                  >

                    <Building2 size={19} />

                    <input
                      id="company_name"
                      name="company_name"
                      type="text"
                      value={formData.company_name}
                      onChange={handleChange}
                      placeholder="e.g. Example Technologies"
                      maxLength={255}
                      disabled={loading}
                      aria-invalid={
                        !!fieldErrors.company_name
                      }
                      aria-describedby={
                        fieldErrors.company_name
                          ? "company-error"
                          : undefined
                      }
                    />

                  </div>


                  {fieldErrors.company_name && (

                    <p
                      id="company-error"
                      role="alert"
                      className="job-field-error"
                    >

                      <AlertCircle size={14} />

                      {fieldErrors.company_name}

                    </p>

                  )}

                </div>


                {/* Location */}

                <div className="job-form-field">

                  <label
                    htmlFor="location"
                    className="job-form-label"
                  >

                    Location

                    <span className="job-form-optional">

                      (Optional)

                    </span>

                  </label>


                  <div
                    className={`job-input-wrapper ${
                      fieldErrors.location
                        ? "input-error"
                        : ""
                    }`}
                  >

                    <MapPin size={19} />

                    <input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="e.g. Bengaluru, India"
                      maxLength={255}
                      disabled={loading}
                      aria-invalid={
                        !!fieldErrors.location
                      }
                      aria-describedby={
                        fieldErrors.location
                          ? "location-error"
                          : undefined
                      }
                    />

                  </div>


                  {fieldErrors.location && (

                    <p
                      id="location-error"
                      role="alert"
                      className="job-field-error"
                    >

                      <AlertCircle size={14} />

                      {fieldErrors.location}

                    </p>

                  )}

                </div>

              </div>

            </section>


            {/* Divider */}

            <div className="job-form-divider" />


            {/* Section 2 - Job description */}

            <section className="job-form-section">


              <div className="job-description-heading">

                <label
                  htmlFor="description"
                  className="job-form-section-title"
                >

                  <span className="job-form-section-number">

                    2

                  </span>

                  Job Description

                  <span className="job-form-required">

                    *

                  </span>

                </label>


                {/* Live word count */}

                <div className="job-description-word-count">

                  <AlignLeft size={14} />

                  {wordCount.toLocaleString("en-IN")}

                  {" "}words

                </div>

              </div>


              {/* Description textarea */}

              <textarea
                id="description"
                name="description"
                rows={6}
                value={formData.description}
                onChange={handleChange}
                placeholder={
                  "Paste the complete job description here...\n\nInclude responsibilities, required technical skills, experience requirements and preferred qualifications."
                }
                disabled={loading}
                required
                aria-invalid={
                  !!fieldErrors.description
                }
                aria-describedby="description-validation"
                className={`job-description-input ${
                  fieldErrors.description
                    ? "input-error"
                    : ""
                }`}
              />


              {/* Validation progress */}

              <div
                id="description-validation"
                className="job-description-validation"
              >

                <div className="job-validation-info">

                  {isDescriptionValid ? (

                    <span
                      className="job-validation-success"
                    >

                      <CheckCircle2 size={15} />

                      Minimum length reached

                    </span>

                  ) : (

                    <span>

                      {characterCount === 0
                        ? "Minimum 50 characters"
                        : `${
                            50 - characterCount
                          } more characters required`}

                    </span>

                  )}


                  <span className="job-character-count">

                    {characterCount.toLocaleString("en-IN")}

                    {" "}characters

                  </span>

                </div>


                <div
                  className="job-progress-track"
                  role="progressbar"
                  aria-label="Minimum description length"
                  aria-valuemin={0}
                  aria-valuemax={50}
                  aria-valuenow={
                    Math.min(characterCount, 50)
                  }
                >

                  <div
                    className={`job-progress-fill ${
                      isDescriptionValid
                        ? "complete"
                        : ""
                    }`}
                    style={{
                      width: `${descriptionProgress}%`,
                    }}
                  />

                </div>


                {/* Description error */}

                {fieldErrors.description && (

                  <p
                    role="alert"
                    className="job-field-error"
                  >

                    <AlertCircle size={14} />

                    {fieldErrors.description}

                  </p>

                )}

              </div>


              {/* Career tip */}

              <div className="job-form-tip">

                <div className="job-form-tip-icon">

                  <Lightbulb size={19} />

                </div>


                <div>

                  <h4 className="job-form-tip-title">

                    Get more accurate career insights

                  </h4>

                  <p className="job-form-tip-description">

                    Include the complete job description,
                    required skills and experience level
                    to help CareerLens AI compare the role
                    with your resume.

                  </p>

                </div>

              </div>

            </section>

          </div>


          {/* Fixed footer */}

          <div className="job-form-footer">


            <div className="job-form-footer-info">

              <FileText
                size={16}
                color="#7c3aed"
              />

              <span>

                Fields marked

                <span className="text-red-500 mx-1">
                  *
                </span>

                are required

              </span>

            </div>


            <div className="job-form-actions">


              {/* Cancel */}

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="job-form-cancel"
              >

                <X size={17} />

                Cancel

              </button>


              {/* Save or update */}

              <button
                type="submit"
                disabled={loading}
                className="job-form-save"
              >

                {loading ? (

                  <>

                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />

                    {isEditing
                      ? "Updating..."
                      : "Saving..."}

                  </>

                ) : isEditing ? (

                  <>

                    <Save size={18} />

                    Update Job

                  </>

                ) : (

                  <>

                    <Plus size={19} />

                    Save Job

                  </>

                )}

              </button>

            </div>

          </div>

        </form>

      </Motion.div>

    </dialog>

  );
}

export default JobForm;