


import {
  useEffect,
  useState,
  useMemo,
  useRef,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  FileText,
  Eye,
  Trash2,
  CheckCircle2,
  X,
  LoaderCircle,
  CalendarDays,
  RefreshCw,
  Search,
  LayoutGrid,
  List,
  UploadCloud,
  Sparkles,
  ArrowRight,
  Files,
  Clock3,
  FolderOpen,
  ArrowDownUp,
  AlertCircle,
  BrainCircuit,
  ArrowUpRight,
} from "lucide-react";

import { motion as Motion } from "framer-motion";

import UploadResume from "../components/UploadResume";
import ViewResume from "../components/ViewResume";
import DeleteResume from "../components/DeleteResume";

import api from "../services/api";


function Resumes() {

  const navigate = useNavigate();

  const uploadRef = useRef(null);


  // Resume data

  const [resumes, setResumes] = useState([]);

  const [totalCount, setTotalCount] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");


  // Popup states

  const [viewResume, setViewResume] = useState(null);

  const [deleteResume, setDeleteResume] = useState(null);


  // Search and filters

  const [search, setSearch] = useState("");

  const [sortBy, setSortBy] = useState("newest");

  const [viewMode, setViewMode] = useState("grid");


  // Refresh state

  const [refreshKey, setRefreshKey] = useState(0);


  // Refresh resumes

  const refreshResumes = () => {

    setRefreshKey((previous) => previous + 1);

  };


  // Scroll to upload section

  const scrollToUpload = () => {

    uploadRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

  };


  // Fetch resumes

  useEffect(() => {

    const controller = new AbortController();

    const fetchResumes = async () => {

      setLoading(true);

      setError("");

      try {

        const response = await api.get(
          "resumes/",
          {
            requiresAuth: true,
            signal: controller.signal,
          }
        );

        const data = response.data;

        if (!controller.signal.aborted) {

          const resumeData = data.results ?? data;

          setResumes(resumeData);

          setTotalCount(
            data.count ?? resumeData.length
          );

        }

      } catch {

        if (!controller.signal.aborted) {

          setError(
            "Unable to fetch resumes. Please try again."
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }
    };

    fetchResumes();

    return () => controller.abort();

  }, [refreshKey]);


  // Automatically dismiss success notification

  useEffect(() => {

    if (!success) return;

    const timer = setTimeout(() => {

      setSuccess("");

    }, 4000);

    return () => clearTimeout(timer);

  }, [success]);


  // Upload success

  const handleUploadSuccess = (resume) => {

    setSuccess(
      `${resume.title} uploaded successfully.`
    );

    setSearch("");

    setSortBy("newest");

    refreshResumes();

  };


  // Delete success

  const handleDeleteSuccess = (resume) => {

    setDeleteResume(null);

    setSuccess(
      `${resume.title} deleted successfully.`
    );

    refreshResumes();

  };


  // Date formatting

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


  // Identify document type

  const getFileType = (resume) => {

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
        border: "#fecaca",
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
        border: "#bfdbfe",
      };

    }

    if (fileName.endsWith(".txt")) {

      return {
        name: "TXT",
        color: "#059669",
        background: "#d1fae5",
        border: "#a7f3d0",
      };

    }

    return {
      name: "Document",
      color: "#7c3aed",
      background: "#ede9fe",
      border: "#ddd6fe",
    };

  };


  // Search and sort resumes

  const filteredResumes = useMemo(() => {

    const searchValue =
      search.trim().toLowerCase();

    const filtered = resumes.filter((resume) => {

      return String(resume.title ?? "")
        .toLowerCase()
        .includes(searchValue);

    });

    return filtered.sort((a, b) => {

      if (sortBy === "oldest") {

        return (
          (Date.parse(a.uploaded_at) || 0) -
          (Date.parse(b.uploaded_at) || 0)
        );

      }

      if (sortBy === "alphabetical") {

        return String(a.title ?? "").localeCompare(
          String(b.title ?? "")
        );

      }

      return (
        (Date.parse(b.uploaded_at) || 0) -
        (Date.parse(a.uploaded_at) || 0)
      );

    });

  }, [resumes, search, sortBy]);


  // Latest uploaded resume

  const latestResume = useMemo(() => {

    if (resumes.length === 0) return null;

    return [...resumes].sort(
      (a, b) =>
        (Date.parse(b.uploaded_at) || 0) -
        (Date.parse(a.uploaded_at) || 0)
    )[0];

  }, [resumes]);


  return (

    <div className="resume-workspace">


      {/* Premium resume page styling */}

      <style>{`

        main:has(> .resume-workspace) {
          background: #eef1f8;
          padding: clamp(16px, 2vw, 32px);
        }

        .resume-workspace {
          width: 100%;

          max-width: 1650px;

          margin: 0 auto;

          display: flex;

          flex-direction: column;

          gap: 24px;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;

          color: #172033;
        }

        .resume-workspace button {
          cursor: pointer;

          transition: all 0.22s ease;
        }

        .resume-workspace button:disabled {
          cursor: not-allowed;
        }

        .resume-workspace svg {
          flex-shrink: 0;
        }

        .resume-workspace button:focus-visible,
        .resume-workspace select:focus-visible {
          outline: 3px solid #a78bfa;
          outline-offset: 3px;
        }


        /* Welcome banner */

        .resume-hero {
          position: relative;

          overflow: hidden;

          isolation: isolate;

          display: flex;

          justify-content: space-between;

          align-items: center;

          gap: 30px;

          padding: 32px 38px;

          border-radius: 24px;

          background: linear-gradient(
            115deg,
            #21184e 0%,
            #4926a5 42%,
            #6d36dc 72%,
            #4f46e5 100%
          );

          color: white;

          box-shadow:
            0 10px 30px rgba(76, 29, 149, 0.15);
        }

        .resume-hero::before {
          content: "";

          position: absolute;

          top: -200px;

          right: -120px;

          width: 400px;

          height: 400px;

          background: #ffffff0d;

          border-radius: 50%;

          z-index: -1;
        }

        .resume-hero-waves {
          position: absolute;

          right: 0;

          bottom: 0;

          width: 48%;

          height: 100%;

          opacity: 0.45;

          pointer-events: none;

          z-index: -1;
        }

        .resume-hero-content {
          flex: 1;

          min-width: 0;

          position: relative;

          z-index: 2;
        }

        .resume-hero-badge {
          display: inline-flex;

          align-items: center;

          gap: 8px;

          background: #ffffff17;

          border: 1px solid #ffffff30;

          padding: 7px 14px;

          border-radius: 30px;

          font-weight: 500;

          color: #f0ebff;

          font-size: 12px;
        }

        .resume-hero-title {
          font-size: clamp(26px, 2.3vw, 36px);

          margin-top: 14px;

          font-weight: 750;

          letter-spacing: -0.9px;

          line-height: 1.25;
        }

        .resume-hero-description {
          margin-top: 10px;

          color: #e4ddff;

          font-size: 15px;

          line-height: 1.7;

          max-width: 580px;
        }

        .resume-hero-actions {
          display: flex;

          flex-wrap: wrap;

          align-items: center;

          gap: 12px;

          margin-top: 22px;
        }

        .resume-primary-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          background: white;

          color: #5b21b6;

          padding: 12px 20px;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 650;

          box-shadow:
            0 4px 12px #17102d20;
        }

        .resume-primary-btn:hover {
          background: #f5f3ff;

          transform: translateY(-2px);
        }

        .resume-secondary-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          background: #ffffff15;

          border: 1px solid #ffffff50;

          color: white;

          padding: 12px 20px;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 600;
        }

        .resume-secondary-btn:hover {
          background: #ffffff30;

          transform: translateY(-2px);
        }


        /* Resume statistics */

        .resume-hero-stats {
          display: flex;

          flex-direction: column;

          gap: 15px;

          position: relative;

          width: 275px;

          flex-shrink: 0;

          padding: 22px;

          background: #17113942;

          border: 1px solid #ffffff35;

          backdrop-filter: blur(16px);

          border-radius: 20px;

          z-index: 2;
        }

        .resume-hero-stat-row {
          display: flex;

          align-items: center;

          gap: 14px;
        }

        .resume-hero-stat-icon {
          width: 46px;

          height: 46px;

          flex-shrink: 0;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 13px;

          background: #ffffff17;

          border: 1px solid #ffffff20;

          color: #f5f3ff;
        }

        .resume-hero-stat-number {
          font-size: 28px;

          line-height: 1.1;

          font-weight: 750;
        }

        .resume-hero-stat-label {
          font-size: 12px;

          color: #e2dcff;

          margin-top: 4px;
        }

        .resume-hero-stat-divider {
          height: 1px;

          background: #ffffff25;
        }


        /* Notification */

        .resume-success {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 12px;

          padding: 16px 20px;

          border-radius: 14px;

          background: #ecfdf5;

          border: 1px solid #a7f3d0;

          color: #047857;

          font-size: 14px;

          font-weight: 500;

          overflow-wrap: anywhere;
        }


        /* Upload wrapper */

        .resume-upload-wrapper {
          scroll-margin-top: 100px;
        }


        /* Resume collection */

        .resume-collection {
          background: white;

          border: 1px solid #dfe3ee;

          border-radius: 22px;

          padding: 25px;

          box-shadow:
            0 3px 8px rgba(15, 23, 42, 0.035);
        }

        .resume-collection-heading {
          display: flex;

          justify-content: space-between;

          align-items: center;

          gap: 15px;

          margin-bottom: 22px;
        }

        .resume-collection-title {
          display: flex;

          align-items: center;

          gap: 11px;

          font-size: 20px;

          font-weight: 700;

          letter-spacing: -0.5px;

          color: #172033;
        }

        .resume-collection-count {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          background: #ede9fe;

          color: #6d28d9;

          border-radius: 30px;

          padding: 4px 12px;

          font-size: 13px;

          font-weight: 700;
        }

        .resume-collection-description {
          color: #64748b;

          font-size: 13px;

          margin-top: 5px;
        }

        .resume-refresh-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          padding: 10px 15px;

          color: #5b21b6;

          background: #f5f3ff;

          border: 1px solid #ddd6fe;

          border-radius: 11px;

          font-size: 13px;

          font-weight: 600;
        }

        .resume-refresh-btn:hover {
          color: white;

          background: #7c3aed;

          border-color: #7c3aed;
        }


        /* Search and filter */

        .resume-toolbar {
          display: flex;

          align-items: center;

          gap: 14px;

          padding: 14px;

          background: #f7f8fc;

          border: 1px solid #e7eaf3;

          border-radius: 16px;

          margin-bottom: 22px;
        }

        .resume-search {
          display: flex;

          align-items: center;

          gap: 11px;

          flex: 1;

          min-width: 0;

          background: white;

          border: 1px solid #dce1ed;

          padding: 12px 15px;

          border-radius: 11px;

          transition: all 0.2s ease;
        }

        .resume-search:focus-within {
          border-color: #8b5cf6;

          box-shadow:
            0 0 0 3px #ede9fe;
        }

        .resume-search input {
          width: 100%;

          min-width: 0;

          outline: none;

          background: transparent;

          color: #172033;

          font-size: 14px;
        }

        .resume-search input::placeholder {
          color: #78849b;
        }

        .resume-sort {
          display: flex;

          align-items: center;

          gap: 9px;

          background: white;

          border: 1px solid #dce1ed;

          padding: 12px 15px;

          border-radius: 11px;
        }

        .resume-sort select {
          background: transparent;

          border: none;

          outline: none;

          color: #334155;

          font-size: 13px;

          font-weight: 500;

          cursor: pointer;
        }

        .resume-view-switch {
          display: inline-flex;

          align-items: center;

          gap: 4px;

          background: white;

          padding: 4px;

          border: 1px solid #dce1ed;

          border-radius: 12px;
        }

        .resume-view-switch button {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 38px;

          height: 38px;

          border-radius: 9px;

          color: #64748b;
        }

        .resume-view-switch button:hover {
          background: #ede9fe;

          color: #7c3aed;
        }

        .resume-view-switch button.active {
          background: linear-gradient(
            135deg,
            #7c3aed,
            #4f46e5
          );

          color: white;

          box-shadow:
            0 3px 8px #7c3aed25;
        }


        /* Resume document grid */

        .resume-grid {
          display: grid;

          grid-template-columns:
            repeat(3, minmax(0, 1fr));

          gap: 18px;
        }

        .resume-list {
          display: flex;

          flex-direction: column;

          gap: 13px;
        }

        .resume-card {
          position: relative;

          overflow: hidden;

          min-width: 0;

          background: white;

          border: 1px solid #dfe3ee;

          border-radius: 18px;

          padding: 21px;

          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .resume-card:hover {
          border-color: #c4b5fd;

          box-shadow:
            0 8px 25px rgba(76, 29, 149, 0.08);
        }

        .resume-card-top {
          display: flex;

          justify-content: space-between;

          align-items: center;

          gap: 10px;
        }

        .resume-file-icon {
          display: flex;

          justify-content: center;

          align-items: center;

          width: 53px;

          height: 53px;

          border-radius: 15px;

          flex-shrink: 0;
        }

        .resume-file-type {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          padding: 5px 11px;

          border-radius: 7px;

          font-size: 11px;

          font-weight: 700;

          letter-spacing: 0.4px;
        }

        .resume-card-title {
          color: #172033;

          font-size: 16px;

          font-weight: 650;

          margin-top: 18px;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;

          letter-spacing: -0.25px;
        }

        .resume-card-date {
          display: flex;

          align-items: center;

          gap: 7px;

          color: #64748b;

          font-size: 12px;

          margin-top: 9px;
        }

        .resume-uploaded-status {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          color: #047857;

          background: #ecfdf5;

          border: 1px solid #d1fae5;

          padding: 5px 10px;

          font-size: 11px;

          font-weight: 600;

          border-radius: 30px;

          margin-top: 14px;
        }


        /* Document card actions */

        .resume-card-actions {
          display: flex;

          align-items: center;

          gap: 10px;

          margin-top: 19px;

          padding-top: 17px;

          border-top: 1px solid #edf0f5;
        }

        .resume-view-btn {
          display: inline-flex;

          justify-content: center;

          align-items: center;

          gap: 8px;

          flex: 1;

          background: linear-gradient(
            120deg,
            #7c3aed,
            #5b3ada,
            #4f46e5
          );

          padding: 11px 15px;

          color: white;

          font-size: 13px;

          font-weight: 600;

          border-radius: 11px;

          box-shadow:
            0 3px 10px #7c3aed20;
        }

        .resume-view-btn:hover {
          transform: translateY(-2px);

          box-shadow:
            0 6px 15px #7c3aed35;
        }

        .resume-delete-btn {
          display: inline-flex;

          justify-content: center;

          align-items: center;

          gap: 7px;

          padding: 11px 15px;

          color: #dc2626;

          background: #fef2f2;

          border: 1px solid #fecaca;

          border-radius: 11px;

          font-size: 13px;

          font-weight: 600;
        }

        .resume-delete-btn:hover {
          background: #dc2626;

          color: white;

          border-color: #dc2626;
        }


        /* List view */

        .resume-list .resume-card {
          display: flex;

          align-items: center;

          gap: 18px;

          padding: 18px 20px;
        }

        .resume-list .resume-card-details {
          flex: 1;

          min-width: 0;
        }

        .resume-list .resume-card-top {
          flex-shrink: 0;
        }

        .resume-list .resume-file-type {
          display: none;
        }

        .resume-list .resume-card-title {
          margin-top: 0;
        }

        .resume-list .resume-uploaded-status {
          margin-top: 0;

          flex-shrink: 0;
        }

        .resume-list .resume-card-actions {
          margin-top: 0;

          padding-top: 0;

          border-top: none;

          flex-shrink: 0;
        }


        /* Empty state */

        .resume-empty {
          display: flex;

          flex-direction: column;

          align-items: center;

          text-align: center;

          padding: 50px 22px;

          border: 2px dashed #ddd6fe;

          background: #faf9ff;

          border-radius: 18px;
        }

        .resume-empty-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 76px;

          height: 76px;

          background: #ede9fe;

          color: #7c3aed;

          border-radius: 22px;
        }

        .resume-empty h3 {
          margin-top: 18px;

          font-size: 19px;

          font-weight: 700;

          color: #172033;
        }

        .resume-empty p {
          color: #64748b;

          font-size: 14px;

          margin-top: 7px;
        }

        .resume-empty button {
          margin-top: 20px;

          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          border-radius: 11px;

          background: #7c3aed;

          color: white;

          padding: 12px 20px;

          font-size: 14px;

          font-weight: 600;
        }

        .resume-empty button:hover {
          background: #6d28d9;
        }


        /* AI feature banner */

        .resume-ai-banner {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 22px;

          padding: 26px 30px;

          border-radius: 20px;

          background: linear-gradient(
            115deg,
            #16172e,
            #25204c,
            #382b70
          );

          color: white;
        }

        .resume-ai-content {
          display: flex;

          align-items: center;

          gap: 17px;
        }

        .resume-ai-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 54px;

          height: 54px;

          flex-shrink: 0;

          border-radius: 16px;

          background: linear-gradient(
            135deg,
            #a855f7,
            #6d28d9
          );
        }

        .resume-ai-banner h3 {
          font-size: 19px;

          font-weight: 700;
        }

        .resume-ai-banner p {
          color: #d2c8f5;

          font-size: 13px;

          margin-top: 5px;

          line-height: 1.6;
        }

        .resume-ai-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          background: white;

          color: #5b21b6;

          padding: 13px 19px;

          font-size: 14px;

          font-weight: 650;

          border-radius: 12px;

          white-space: nowrap;
        }

        .resume-ai-button:hover {
          background: #ede9fe;

          transform: translateY(-2px);
        }


        /* Responsive layouts */

        @media (max-width: 1350px) {

          .resume-grid {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

        }

        @media (max-width: 1050px) {

          .resume-hero {
            padding: 26px;
          }

          .resume-hero-stats {
            width: 230px;
          }

        }

        @media (max-width: 850px) {

          .resume-hero {
            flex-direction: column;

            align-items: stretch;

            gap: 22px;
          }

          .resume-hero-stats {
            width: 100%;
          }

          .resume-toolbar {
            flex-wrap: wrap;
          }

          .resume-search {
            flex-basis: 100%;
          }

          .resume-sort {
            flex: 1;
          }

          .resume-sort select {
            width: 100%;
          }

          .resume-ai-banner {
            flex-direction: column;

            align-items: stretch;

            padding: 22px;
          }

          .resume-list .resume-uploaded-status {
            display: none;
          }

        }

        @media (max-width: 650px) {

          .resume-workspace {
            gap: 18px;
          }

          .resume-grid {
            grid-template-columns: 1fr;
          }

          .resume-hero {
            padding: 23px;
          }

          .resume-collection {
            padding: 17px;
          }

          .resume-collection-title {
            font-size: 17px;
          }

          .resume-collection-description {
            font-size: 12px;
          }

          .resume-refresh-btn span {
            display: none;
          }

          .resume-refresh-btn {
            padding: 11px;
          }

          .resume-toolbar {
            padding: 10px;

            gap: 10px;
          }

          .resume-list .resume-card {
            flex-wrap: wrap;

            gap: 12px;
          }

          .resume-list .resume-card-actions {
            flex-basis: 100%;

            border-top: 1px solid #edf0f5;

            padding-top: 13px;
          }

          .resume-ai-content {
            align-items: flex-start;
          }

        }

        @media (max-width: 480px) {

          .resume-primary-btn,
          .resume-secondary-btn {
            width: 100%;
          }

          .resume-hero-title {
            font-size: 25px;
          }

          .resume-hero-description {
            font-size: 14px;
          }

          .resume-card {
            padding: 17px;
          }

          .resume-collection-count {
            padding: 3px 9px;
          }

          .resume-ai-banner h3 {
            font-size: 17px;
          }

        }

      `}</style>


      {/* Welcome banner */}

      <Motion.section
        initial={{
          opacity: 0,
          y: 12,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.4,
        }}
        className="resume-hero"
      >


        {/* Decorative waves */}

        <svg
          className="resume-hero-waves"
          viewBox="0 0 500 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >

          {Array.from(
            { length: 32 },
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


        {/* Banner content */}

        <div className="resume-hero-content">

          <div className="resume-hero-badge">

            <Files size={16} />

            Document Management

          </div>

          <h1 className="resume-hero-title">

            Your resume workspace

          </h1>

          <p className="resume-hero-description">

            Organize your resumes, review extracted
            content and discover how your experience
            matches your target roles.

          </p>


          <div className="resume-hero-actions">

            <button
              onClick={scrollToUpload}
              className="resume-primary-btn"
            >

              <UploadCloud size={19} />

              Upload Resume

            </button>


            <button
              onClick={() => navigate("/assistant")}
              className="resume-secondary-btn"
            >

              <Sparkles size={18} />

              Ask AI Assistant

              <ArrowRight size={16} />

            </button>

          </div>

        </div>


        {/* Resume statistics */}

        <div className="resume-hero-stats">

          <div className="resume-hero-stat-row">

            <div className="resume-hero-stat-icon">

              <Files size={23} />

            </div>

            <div>

              <div className="resume-hero-stat-number">

                {loading
                  ? "..."
                  : error
                  ? "—"
                  : totalCount}

              </div>

              <p className="resume-hero-stat-label">

                Total resumes

              </p>

            </div>

          </div>


          <div className="resume-hero-stat-divider" />


          <div className="resume-hero-stat-row">

            <div className="resume-hero-stat-icon">

              <Clock3 size={22} />

            </div>

            <div>

              <p className="text-sm font-semibold">

                {loading
                  ? "Loading..."
                  : error
                  ? "Unavailable"
                  : latestResume
                  ? formatDate(latestResume.uploaded_at)
                  : "No uploads yet"}

              </p>

              <p className="resume-hero-stat-label">

                Latest upload

              </p>

            </div>

          </div>

        </div>

      </Motion.section>


      {/* Success notification */}

      {success && (

        <Motion.div
          initial={{
            opacity: 0,
            y: -8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="resume-success"
          role="status"
        >

          <div className="flex items-center gap-3">

            <CheckCircle2 size={21} />

            <span>{success}</span>

          </div>

          <button
            onClick={() => setSuccess("")}
            aria-label="Dismiss notification"
          >

            <X size={19} />

          </button>

        </Motion.div>

      )}


      {/* Upload resume section */}

      <div
        ref={uploadRef}
        className="resume-upload-wrapper"
      >

        <UploadResume
          onUploadSuccess={handleUploadSuccess}
        />

      </div>


      {/* Resume collection */}

      <section className="resume-collection">


        {/* Collection heading */}

        <div className="resume-collection-heading">

          <div>

            <h2 className="resume-collection-title">

              <FolderOpen
                size={23}
                color="#7c3aed"
              />

              My Resumes

              <span className="resume-collection-count">

                {loading
                  ? "..."
                  : error
                  ? "—"
                  : totalCount}

              </span>

            </h2>

            <p className="resume-collection-description">

              Manage and review your uploaded documents.

            </p>

          </div>


          <button
            onClick={refreshResumes}
            disabled={loading}
            className="resume-refresh-btn"
            aria-label="Refresh resumes"
          >

            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />

            <span>Refresh</span>

          </button>

        </div>


        {/* Search and filter toolbar */}

        <div className="resume-toolbar">


          {/* Search */}

          <div className="resume-search">

            <Search
              size={19}
              color="#8491a7"
            />

            <input
              type="text"
              placeholder="Search resumes by name..."
              value={search}
              aria-label="Search resumes"
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            {search && (

              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >

                <X
                  size={17}
                  color="#64748b"
                />

              </button>

            )}

          </div>


          {/* Sorting */}

          <div className="resume-sort">

            <ArrowDownUp
              size={17}
              color="#7c3aed"
            />

            <select
              value={sortBy}
              aria-label="Sort resumes"
              onChange={(event) =>
                setSortBy(event.target.value)
              }
            >

              <option value="newest">
                Newest first
              </option>

              <option value="oldest">
                Oldest first
              </option>

              <option value="alphabetical">
                Name A–Z
              </option>

            </select>

          </div>


          {/* Grid and list switch */}

          <div className="resume-view-switch">

            <button
              onClick={() => setViewMode("grid")}
              className={
                viewMode === "grid" ? "active" : ""
              }
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              title="Grid view"
            >

              <LayoutGrid size={19} />

            </button>

            <button
              onClick={() => setViewMode("list")}
              className={
                viewMode === "list" ? "active" : ""
              }
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              title="List view"
            >

              <List size={20} />

            </button>

          </div>

        </div>


        {/* Loading state */}

        {loading ? (

          <div className="flex flex-col
            items-center justify-center py-16">

            <LoaderCircle
              size={40}
              className="animate-spin text-violet-600"
            />

            <p className="mt-4 text-sm
              font-medium text-slate-500">

              Loading your resumes...

            </p>

          </div>


        ) : error ? (


          /* Error state */

          <div className="resume-empty">

            <AlertCircle
              size={45}
              className="text-red-500"
            />

            <h3>Unable to load documents</h3>

            <p>{error}</p>

            <button onClick={refreshResumes}>

              <RefreshCw size={17} />

              Try again

            </button>

          </div>


        ) : resumes.length === 0 ? (


          /* No resumes */

          <div className="resume-empty">

            <div className="resume-empty-icon">

              <FileText size={38} />

            </div>

            <h3>Your resume collection is empty</h3>

            <p>

              Upload your first resume to begin
              exploring career opportunities.

            </p>

            <button onClick={scrollToUpload}>

              <UploadCloud size={18} />

              Upload your first resume

            </button>

          </div>


        ) : filteredResumes.length === 0 ? (


          /* No search results */

          <div className="resume-empty">

            <div className="resume-empty-icon">

              <Search size={34} />

            </div>

            <h3>No matching resumes</h3>

            <p>

              Try searching with another resume name.

            </p>

            <button onClick={() => setSearch("")}>

              <X size={17} />

              Clear search

            </button>

          </div>


        ) : (


          /* Resume cards */

          <div
            className={
              viewMode === "grid"
                ? "resume-grid"
                : "resume-list"
            }
          >

            {filteredResumes.map((resume, index) => {

              const fileType = getFileType(resume);

              return (

                <Motion.article
                  key={resume.id}
                  initial={{
                    opacity: 0,
                    y: 12,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(index, 6) * 0.05,
                  }}
                  className="resume-card"
                >


                  {/* Document icon and type */}

                  <div className="resume-card-top">

                    <div
                      className="resume-file-icon"
                      style={{
                        background: fileType.background,
                        color: fileType.color,
                      }}
                    >

                      <FileText size={27} />

                    </div>


                    <span
                      className="resume-file-type"
                      style={{
                        background: fileType.background,
                        color: fileType.color,
                        border: `1px solid ${fileType.border}`,
                      }}
                    >

                      {fileType.name}

                    </span>

                  </div>


                  {/* Resume information */}

                  <div className="resume-card-details">

                    <h3
                      className="resume-card-title"
                      title={resume.title}
                    >

                      {resume.title}

                    </h3>


                    <div className="resume-card-date">

                      <CalendarDays size={15} />

                      {formatDate(resume.uploaded_at)}

                    </div>

                  </div>


                  {/* Upload status */}

                  <div className="resume-uploaded-status">

                    <CheckCircle2 size={13} />

                    Uploaded

                  </div>


                  {/* Card actions */}

                  <div className="resume-card-actions">

                    <button
                      onClick={() => setViewResume(resume)}
                      className="resume-view-btn"
                    >

                      <Eye size={17} />

                      View Resume

                    </button>


                    <button
                      onClick={() =>
                        setDeleteResume(resume)
                      }
                      className="resume-delete-btn"
                      aria-label={`Delete ${resume.title}`}
                    >

                      <Trash2 size={17} />

                      Delete

                    </button>

                  </div>

                </Motion.article>

              );

            })}

          </div>

        )}


        {/* Collection summary */}

        {!loading && !error && resumes.length > 0 && (

          <div className="mt-6 flex flex-wrap
            items-center justify-between gap-3
            border-t border-slate-100 pt-5">

            <p className="text-sm text-slate-500">

              Showing{" "}

              <span className="font-semibold
                text-slate-800">

                {filteredResumes.length}

              </span>

              {" "}of{" "}

              <span className="font-semibold
                text-slate-800">

                {totalCount}

              </span>

              {" "}resumes

            </p>

            <button
              onClick={() => navigate("/skill-gap")}
              className="inline-flex items-center
              gap-2 text-sm font-semibold
              text-violet-700 hover:text-violet-900"
            >

              Explore skill gaps

              <ArrowUpRight size={16} />

            </button>

          </div>

        )}

      </section>


      {/* AI assistant promotional section */}

      <section className="resume-ai-banner">

        <div className="resume-ai-content">

          <div className="resume-ai-icon">

            <BrainCircuit
              size={29}
              color="white"
            />

          </div>

          <div>

            <h3>
              Make your resume work harder
            </h3>

            <p>

              Ask CareerLens AI to identify missing
              skills, suggest improvements and compare
              your resume with job requirements.

            </p>

          </div>

        </div>


        <button
          onClick={() => navigate("/assistant")}
          className="resume-ai-button"
        >

          <Sparkles size={18} />

          Analyze with AI

          <ArrowRight size={17} />

        </button>

      </section>


      {/* View resume popup */}

      {viewResume && (

        <ViewResume
          resume={viewResume}
          onClose={() => setViewResume(null)}
        />

      )}


      {/* Delete resume popup */}

      {deleteResume && (

        <DeleteResume
          resume={deleteResume}
          onClose={() => setDeleteResume(null)}
          onDeleted={handleDeleteSuccess}
        />

      )}

    </div>

  );
}

export default Resumes;