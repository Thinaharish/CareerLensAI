

import { useState, useRef } from "react";

import {
  CloudUpload,
  FileText,
  X,
  Upload,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  FileUp,
  HardDrive,
  PencilLine,
  ArrowRight,
} from "lucide-react";

import {
  motion as Motion,
  AnimatePresence,
} from "framer-motion";

import api from "../services/api";


function UploadResume({ onUploadSuccess }) {

  // File state

  const [file, setFile] = useState(null);

  const [title, setTitle] = useState("");

  const [dragging, setDragging] = useState(false);

  const [uploading, setUploading] = useState(false);

  const [progress, setProgress] = useState(0);

  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  const uploadingRef = useRef(false);


  // Supported file types

  const fileTypes = [

    {
      extension: "PDF",
      color: "#dc2626",
      background: "#fee2e2",
      border: "#fecaca",
    },

    {
      extension: "DOCX",
      color: "#2563eb",
      background: "#dbeafe",
      border: "#bfdbfe",
    },

    {
      extension: "TXT",
      color: "#047857",
      background: "#d1fae5",
      border: "#a7f3d0",
    },

  ];


  // Format file size

  const formatFileSize = (bytes) => {

    if (bytes < 1024) {
      return `${bytes} Bytes`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  };


  // Validate selected file

  const handleFileSelect = (selectedFile) => {

    if (!selectedFile || uploadingRef.current) {
      return;
    }

    setError("");

    setProgress(0);

    const allowedExtensions = [
      "pdf",
      "docx",
      "txt",
    ];

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    if (
      !selectedFile.name.includes(".") ||
      !allowedExtensions.includes(extension)
    ) {

      setError(
        "Unsupported file format. Please upload a PDF, DOCX or TXT file."
      );

      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {

      setError(
        "Your file exceeds the maximum allowed size of 5 MB."
      );

      return;
    }

    if (selectedFile.size === 0) {

      setError(
        "The selected file is empty. Please choose another file."
      );

      return;
    }

    setFile(selectedFile);

    const fileName = selectedFile.name.replace(
      /\.[^/.]+$/,
      ""
    );

    setTitle(fileName.slice(0, 255));

  };


  // Drag over

  const handleDragOver = (event) => {

    event.preventDefault();

    if (uploadingRef.current) return;

    setDragging(true);

  };


  // Drag leave

  const handleDragLeave = (event) => {

    event.preventDefault();

    if (
      !event.currentTarget.contains(event.relatedTarget)
    ) {

      setDragging(false);

    }

  };


  // Drop file

  const handleDrop = (event) => {

    event.preventDefault();

    setDragging(false);

    if (uploadingRef.current) return;

    const files = event.dataTransfer.files;

    if (files.length > 1) {

      setError(
        "Please upload one resume at a time."
      );

      return;
    }

    handleFileSelect(files[0]);

  };


  // Remove selected file

  const removeFile = () => {

    setFile(null);

    setTitle("");

    setError("");

    setProgress(0);

    setDragging(false);

    if (fileInputRef.current) {

      fileInputRef.current.value = "";

    }

  };


  // Open file browser

  const browseFiles = () => {

    if (!uploadingRef.current) {

      fileInputRef.current?.click();

    }

  };


  // Upload resume

  const handleUpload = async (event) => {

    event.preventDefault();

    if (uploadingRef.current) return;

    if (!file) {

      setError("Please select a resume.");

      return;
    }

    if (!title.trim()) {

      setError("Please enter a resume title.");

      return;
    }

    const formData = new FormData();

    formData.append("title", title.trim());

    formData.append("file", file);

    uploadingRef.current = true;

    setUploading(true);

    setProgress(0);

    setError("");

    try {

      const response = await api.post(
        "resumes/",
        formData,
        {
          requiresAuth: true,

          onUploadProgress: (event) => {

            if (event.total) {

              const percentage = Math.round(
                (event.loaded * 100) / event.total
              );

              setProgress(
                Math.min(percentage, 100)
              );

            }

          },

        }
      );

      removeFile();

      onUploadSuccess(response.data);

    } catch (error) {

      const data = error.response?.data;

      const message =
        data?.file ||
        data?.title ||
        data?.detail ||
        data?.non_field_errors;

      const errorMessage = Array.isArray(message)
        ? message[0]
        : message;

      setError(
        typeof errorMessage === "string"
          ? errorMessage
          : "Unable to upload resume. Please try again."
      );

      setProgress(0);

    } finally {

      uploadingRef.current = false;

      setUploading(false);

    }
  };


  // Selected file information

  const selectedExtension = file
    ? file.name.split(".").pop().toUpperCase()
    : "";

  const selectedFileType = fileTypes.find(
    (type) => type.extension === selectedExtension
  );


  return (

    <section className="premium-upload">


      {/* Premium upload styling */}

      <style>{`

        .premium-upload {
          position: relative;

          overflow: hidden;

          background: white;

          border: 1px solid #dfe3ee;

          border-radius: 22px;

          padding: 24px;

          box-shadow:
            0 3px 8px rgba(15, 23, 42, 0.035);

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;
        }

        .premium-upload button {
          transition: all 0.22s ease;

          cursor: pointer;
        }

        .premium-upload button:disabled {
          cursor: not-allowed;
        }

        .premium-upload svg {
          flex-shrink: 0;
        }

        .premium-upload button:focus-visible {
          outline: 3px solid #a78bfa;

          outline-offset: 3px;
        }


        /* Heading */

        .upload-heading {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 18px;

          margin-bottom: 20px;
        }

        .upload-heading-left {
          display: flex;

          align-items: center;

          gap: 13px;
        }

        .upload-heading-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 45px;

          height: 45px;

          flex-shrink: 0;

          background: linear-gradient(
            135deg,
            #ede9fe,
            #e0e7ff
          );

          border: 1px solid #ddd6fe;

          color: #7c3aed;

          border-radius: 13px;
        }

        .upload-heading-title {
          color: #172033;

          font-size: 19px;

          font-weight: 700;

          letter-spacing: -0.45px;
        }

        .upload-heading-description {
          margin-top: 4px;

          color: #64748b;

          font-size: 13px;
        }

        .upload-size-badge {
          display: inline-flex;

          align-items: center;

          gap: 7px;

          background: #f1f5f9;

          color: #475569;

          border: 1px solid #e2e8f0;

          padding: 8px 13px;

          border-radius: 10px;

          font-size: 12px;

          font-weight: 600;

          white-space: nowrap;
        }


        /* Drag and drop */

        .upload-dropzone {
          position: relative;

          overflow: hidden;

          width: 100%;

          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 25px;

          text-align: left;

          padding: 27px 30px;

          background: linear-gradient(
            110deg,
            #f5f3ff,
            #f8f7ff,
            #eef2ff
          );

          border: 2px dashed #c4b5fd;

          border-radius: 18px;

          transition: all 0.25s ease;
        }

        .upload-dropzone:hover {
          background: linear-gradient(
            110deg,
            #ede9fe,
            #f5f3ff,
            #e9edff
          );

          border-color: #8b5cf6;
        }

        .upload-dropzone.drag-active {
          background: #ede9fe;

          border-color: #7c3aed;

          box-shadow:
            0 0 0 4px #ede9fe;
        }

        .upload-dropzone-content {
          display: flex;

          align-items: center;

          gap: 20px;

          min-width: 0;
        }

        .upload-cloud-icon {
          position: relative;

          display: flex;

          align-items: center;

          justify-content: center;

          width: 70px;

          height: 70px;

          flex-shrink: 0;

          color: white;

          background: linear-gradient(
            135deg,
            #9333ea,
            #7c3aed,
            #4f46e5
          );

          border-radius: 21px;

          box-shadow:
            0 8px 20px rgba(124, 58, 237, 0.22);

          transition: all 0.25s ease;
        }

        .upload-dropzone:hover .upload-cloud-icon {
          transform: translateY(-4px);
        }

        .upload-cloud-icon::after {
          content: "";

          position: absolute;

          inset: 4px;

          border: 1px solid #ffffff30;

          border-radius: 17px;
        }

        .upload-drop-title {
          display: block;

          color: #172033;

          font-size: 17px;

          font-weight: 700;

          letter-spacing: -0.35px;
        }

        .upload-drop-description {
          display: block;

          margin-top: 5px;

          font-size: 13px;

          color: #64748b;

          line-height: 1.6;
        }


        /* File type badges */

        .upload-format-list {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 8px;

          margin-top: 12px;
        }

        .upload-format-badge {
          display: inline-flex;

          align-items: center;

          gap: 5px;

          padding: 4px 9px;

          border-radius: 7px;

          font-size: 11px;

          font-weight: 700;

          letter-spacing: 0.2px;
        }


        /* Browse files button */

        .upload-browse-button {
          display: inline-flex;

          flex-shrink: 0;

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

          padding: 13px 22px;

          border-radius: 12px;

          box-shadow:
            0 5px 15px rgba(109, 40, 217, 0.2);

          font-size: 14px;

          font-weight: 600;

          transition: all 0.22s ease;

          white-space: nowrap;
        }

        .upload-dropzone:hover .upload-browse-button {
          transform: translateY(-2px);

          box-shadow:
            0 8px 20px rgba(109, 40, 217, 0.3);
        }


        /* Selected document */

        .upload-selected {
          display: flex;

          flex-direction: column;

          gap: 20px;
        }

        .upload-file-preview {
          display: flex;

          align-items: center;

          gap: 17px;

          padding: 19px;

          background: linear-gradient(
            120deg,
            #f8f7ff,
            #f2f5ff
          );

          border: 1px solid #ddd6fe;

          border-radius: 16px;
        }

        .upload-selected-icon {
          width: 55px;

          height: 55px;

          display: flex;

          align-items: center;

          justify-content: center;

          flex-shrink: 0;

          border-radius: 15px;
        }

        .upload-file-details {
          flex: 1;

          min-width: 0;
        }

        .upload-file-name {
          font-size: 15px;

          font-weight: 650;

          color: #172033;

          overflow: hidden;

          white-space: nowrap;

          text-overflow: ellipsis;
        }

        .upload-file-meta {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 10px;

          margin-top: 7px;

          font-size: 12px;

          color: #64748b;
        }

        .upload-file-ready {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          color: #047857;

          background: #d1fae5;

          padding: 6px 11px;

          border-radius: 30px;

          font-size: 12px;

          font-weight: 600;

          white-space: nowrap;
        }

        .upload-remove {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 38px;

          height: 38px;

          flex-shrink: 0;

          background: white;

          color: #64748b;

          border: 1px solid #e2e8f0;

          border-radius: 11px;
        }

        .upload-remove:hover {
          background: #fee2e2;

          border-color: #fecaca;

          color: #dc2626;
        }


        /* Resume title input */

        .upload-title-label {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 8px;

          margin-bottom: 9px;

          color: #334155;

          font-size: 14px;

          font-weight: 600;
        }

        .upload-title-count {
          color: #64748b;

          font-size: 12px;

          font-weight: 400;
        }

        .upload-title-input {
          display: flex;

          align-items: center;

          gap: 12px;

          padding: 13px 16px;

          background: #f8f9fd;

          border: 1px solid #dce1ed;

          border-radius: 12px;

          transition: all 0.2s ease;
        }

        .upload-title-input:focus-within {
          background: white;

          border-color: #8b5cf6;

          box-shadow:
            0 0 0 4px #ede9fe;
        }

        .upload-title-input input {
          flex: 1;

          min-width: 0;

          width: 100%;

          outline: none;

          background: transparent;

          color: #172033;

          font-size: 14px;

          font-weight: 500;
        }

        .upload-title-input input::placeholder {
          color: #94a3b8;
        }


        /* Progress bar */

        .upload-progress-section {
          background: #f8f9fd;

          padding: 17px;

          border-radius: 14px;

          border: 1px solid #e9eaf5;
        }

        .upload-progress-header {
          display: flex;

          justify-content: space-between;

          align-items: center;

          gap: 10px;

          margin-bottom: 11px;

          color: #475569;

          font-size: 13px;

          font-weight: 500;
        }

        .upload-progress-track {
          width: 100%;

          height: 9px;

          background: #e2e8f0;

          border-radius: 30px;

          overflow: hidden;
        }

        .upload-progress-bar {
          height: 100%;

          background: linear-gradient(
            90deg,
            #7c3aed,
            #6366f1,
            #06b6d4
          );

          border-radius: 30px;

          transition: width 0.25s ease;
        }


        /* Bottom actions */

        .upload-actions {
          display: flex;

          justify-content: flex-end;

          align-items: center;

          gap: 12px;

          padding-top: 18px;

          border-top: 1px solid #edf0f5;
        }

        .upload-cancel-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          background: #f1f5f9;

          border: 1px solid #e2e8f0;

          color: #475569;

          padding: 12px 22px;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 600;
        }

        .upload-cancel-button:hover {
          background: #e2e8f0;

          color: #172033;
        }

        .upload-submit-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 10px;

          padding: 13px 25px;

          border-radius: 12px;

          color: white;

          background: linear-gradient(
            120deg,
            #7c3aed,
            #5b3ada,
            #4f46e5
          );

          box-shadow:
            0 5px 15px rgba(109, 40, 217, 0.2);

          font-weight: 600;

          font-size: 14px;
        }

        .upload-submit-button:enabled:hover {
          transform: translateY(-2px);

          box-shadow:
            0 8px 20px rgba(109, 40, 217, 0.3);
        }

        .upload-submit-button:disabled,
        .upload-cancel-button:disabled,
        .upload-remove:disabled {
          opacity: 0.65;
        }


        /* Error notification */

        .upload-error {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 12px;

          padding: 14px 17px;

          margin-bottom: 18px;

          background: #fef2f2;

          border: 1px solid #fecaca;

          color: #b91c1c;

          font-size: 13px;

          font-weight: 500;

          border-radius: 13px;
        }


        /* Mobile responsive */

        @media (max-width: 850px) {

          .upload-dropzone {
            padding: 23px;

            gap: 18px;

            flex-direction: column;

            text-align: center;
          }

          .upload-dropzone-content {
            flex-direction: column;

            gap: 15px;
          }

          .upload-format-list {
            justify-content: center;
          }

          .upload-cloud-icon {
            width: 60px;

            height: 60px;

            border-radius: 18px;
          }

          .upload-file-ready {
            display: none;
          }

        }

        @media (max-width: 600px) {

          .premium-upload {
            padding: 17px;
          }

          .upload-heading {
            gap: 10px;

            flex-wrap: wrap;
          }

          .upload-heading-title {
            font-size: 17px;
          }

          .upload-heading-description {
            font-size: 12px;
          }

          .upload-size-badge {
            padding: 6px 10px;

            font-size: 11px;
          }

          .upload-drop-title {
            font-size: 16px;
          }

          .upload-dropzone {
            padding: 23px 15px;
          }

          .upload-browse-button {
            width: 100%;
          }

          .upload-file-preview {
            padding: 15px;

            gap: 12px;
          }

          .upload-selected-icon {
            width: 44px;

            height: 44px;
          }

          .upload-file-name {
            font-size: 13px;
          }

          .upload-actions {
            flex-direction: column-reverse;
          }

          .upload-cancel-button,
          .upload-submit-button {
            width: 100%;
          }

        }

        @media (prefers-reduced-motion: reduce) {

          .premium-upload button,
          .premium-upload .upload-cloud-icon {
            transition: none;
          }

        }

      `}</style>


      {/* Upload heading */}

      <div className="upload-heading">

        <div className="upload-heading-left">

          <div className="upload-heading-icon">

            <FileUp size={23} />

          </div>

          <div>

            <h2 className="upload-heading-title">

              Upload Resume

            </h2>

            <p className="upload-heading-description">

              Add a new resume to your collection.

            </p>

          </div>

        </div>


        {/* File size information */}

        <div className="upload-size-badge">

          <HardDrive size={15} />

          Maximum 5 MB

        </div>

      </div>


      {/* Error notification */}

      <AnimatePresence>

        {error && (

          <Motion.div
            initial={{
              opacity: 0,
              y: -8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
            }}
            role="alert"
            className="upload-error"
          >

            <div className="flex items-center gap-3">

              <AlertCircle size={19} />

              <span>{error}</span>

            </div>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >

              <X size={18} />

            </button>

          </Motion.div>

        )}

      </AnimatePresence>


      {/* Upload form */}

      <form onSubmit={handleUpload}>


        {/* Hidden file input */}

        <input
          type="file"
          ref={fileInputRef}
          accept=".pdf,.docx,.txt"
          className="hidden"
          disabled={uploading}
          onChange={(event) => {

            handleFileSelect(
              event.target.files[0]
            );

            event.target.value = "";

          }}
        />


        <AnimatePresence mode="wait">

          {!file ? (


            /* Drag and drop area */

            <Motion.button
              key="dropzone"
              type="button"
              initial={{
                opacity: 0,
                y: 8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
              }}
              transition={{
                duration: 0.2,
              }}
              onClick={browseFiles}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`upload-dropzone ${
                dragging ? "drag-active" : ""
              }`}
            >

              <span className="upload-dropzone-content">


                {/* Cloud icon */}

                <span className="upload-cloud-icon">

                  <CloudUpload
                    size={35}
                    strokeWidth={1.8}
                  />

                </span>


                {/* Upload instructions */}

                <span>

                  <span className="upload-drop-title">

                    {dragging
                      ? "Drop your resume here"
                      : "Drag and drop your resume"}

                  </span>

                  <span className="upload-drop-description">

                    Or choose a file from your computer
                    to get started.

                  </span>


                  {/* Supported formats */}

                  <span className="upload-format-list">

                    {fileTypes.map((type) => (

                      <span
                        key={type.extension}
                        className="upload-format-badge"
                        style={{
                          background: type.background,
                          color: type.color,
                          border: `1px solid ${type.border}`,
                        }}
                      >

                        <FileText size={12} />

                        {type.extension}

                      </span>

                    ))}

                  </span>

                </span>

              </span>


              {/* Browse files */}

              <span className="upload-browse-button">

                <FolderOpen size={19} />

                Browse Files

                <ArrowRight size={16} />

              </span>

            </Motion.button>


          ) : (


            /* Selected file section */

            <Motion.div
              key="selected-file"
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
              }}
              transition={{
                duration: 0.25,
              }}
              className="upload-selected"
            >


              {/* Selected document preview */}

              <div className="upload-file-preview">

                <div
                  className="upload-selected-icon"
                  style={{
                    background:
                      selectedFileType?.background,
                    color:
                      selectedFileType?.color,
                  }}
                >

                  <FileText size={28} />

                </div>


                {/* Document information */}

                <div className="upload-file-details">

                  <p
                    className="upload-file-name"
                    title={file.name}
                  >

                    {file.name}

                  </p>


                  <div className="upload-file-meta">

                    <span
                      className="upload-format-badge"
                      style={{
                        background:
                          selectedFileType?.background,
                        color:
                          selectedFileType?.color,
                        border:
                          `1px solid ${selectedFileType?.border}`,
                      }}
                    >

                      {selectedExtension}

                    </span>

                    <span>

                      {formatFileSize(file.size)}

                    </span>

                  </div>

                </div>


                {/* Ready status */}

                {!uploading && (

                  <div className="upload-file-ready">

                    <CheckCircle2 size={15} />

                    Ready to upload

                  </div>

                )}


                {/* Remove file */}

                <button
                  type="button"
                  onClick={removeFile}
                  disabled={uploading}
                  aria-label="Remove selected file"
                  title="Remove file"
                  className="upload-remove"
                >

                  <X size={19} />

                </button>

              </div>


              {/* Resume title */}

              <div>

                <label
                  htmlFor="resume-title"
                  className="upload-title-label"
                >

                  <span>

                    Resume Title

                    <span className="text-red-500 ml-1">
                      *
                    </span>

                  </span>

                  <span className="upload-title-count">

                    {title.length}/255

                  </span>

                </label>


                <div className="upload-title-input">

                  <PencilLine
                    size={18}
                    color="#7c3aed"
                  />

                  <input
                    id="resume-title"
                    type="text"
                    value={title}
                    onChange={(event) =>
                      setTitle(event.target.value)
                    }
                    placeholder="Python Developer Resume"
                    maxLength={255}
                    disabled={uploading}
                    required
                  />

                </div>

                <p className="mt-2 text-xs
                  text-slate-500">

                  Give your resume a recognizable name
                  for future job comparisons.

                </p>

              </div>


              {/* Upload progress */}

              {uploading && (

                <div className="upload-progress-section">

                  <div
                    className="upload-progress-header"
                    role="status"
                  >

                    <div
                      className="flex items-center gap-2"
                    >

                      <LoaderCircle
                        size={17}
                        className="animate-spin
                        text-violet-600"
                      />

                      <span>

                        {progress === 100
                          ? "Processing your resume..."
                          : "Uploading your resume..."}

                      </span>

                    </div>

                    <span className="font-semibold
                      text-violet-700">

                      {progress}%

                    </span>

                  </div>


                  <div
                    className="upload-progress-track"
                    role="progressbar"
                    aria-label="File upload progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                  >

                    <div
                      className="upload-progress-bar"
                      style={{
                        width: `${progress}%`,
                      }}
                    />

                  </div>

                </div>

              )}


              {/* Action buttons */}

              <div className="upload-actions">


                {/* Cancel */}

                <button
                  type="button"
                  onClick={removeFile}
                  disabled={uploading}
                  className="upload-cancel-button"
                >

                  <X size={17} />

                  Cancel

                </button>


                {/* Submit */}

                <button
                  type="submit"
                  disabled={uploading}
                  className="upload-submit-button"
                >

                  {uploading ? (

                    <>

                      <LoaderCircle
                        size={19}
                        className="animate-spin"
                      />

                      {progress === 100
                        ? "Processing..."
                        : "Uploading..."}

                    </>

                  ) : (

                    <>

                      <Upload size={18} />

                      Upload Resume

                      <ArrowRight size={16} />

                    </>

                  )}

                </button>

              </div>

            </Motion.div>

          )}

        </AnimatePresence>

      </form>

    </section>

  );
}

export default UploadResume;