
import { useEffect, useState } from "react";

import {
  useNavigate,
  useOutletContext,
} from "react-router-dom";

import {
  FileText,
  UploadCloud,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  BriefcaseBusiness,
  BrainCircuit,
  ChartNoAxesCombined,
  ArrowRight,
  CalendarDays,
  Building2,
  Bot,
  Plus,
  Target,
  CheckCircle2,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Zap,
  Clock3,
} from "lucide-react";

import { motion as Motion } from "framer-motion";

import api from "../services/api";


function Dashboard() {

  const { user } = useOutletContext();

  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);

  const [jobs, setJobs] = useState([]);

  const [resumeCount, setResumeCount] = useState(0);

  const [jobCount, setJobCount] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);


  // Fetch dashboard data

  useEffect(() => {

    const controller = new AbortController();

    const fetchDashboard = async () => {

      try {

        setLoading(true);

        setError("");

        const [resumeResponse, jobResponse] =
          await Promise.all([

            api.get("resumes/", {
              requiresAuth: true,
              signal: controller.signal,
            }),

            api.get("jobs/", {
              requiresAuth: true,
              signal: controller.signal,
            }),

          ]);

        if (controller.signal.aborted) return;

        const resumeData =
          resumeResponse.data.results ??
          resumeResponse.data;

        const jobData =
          jobResponse.data.results ??
          jobResponse.data;

        setResumes(resumeData);

        setJobs(jobData);

        setResumeCount(
          resumeResponse.data.count ??
          resumeData.length
        );

        setJobCount(
          jobResponse.data.count ??
          jobData.length
        );

      } catch {

        if (!controller.signal.aborted) {

          setError(
            "Unable to load your dashboard. Please try again."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    };

    fetchDashboard();

    return () => controller.abort();

  }, [refreshKey]);


  // Personalized greeting

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
      ? "Good afternoon"
      : "Good evening";


  // Current date

  const today = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );


  // Format document date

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


  // Dashboard statistics

  const statistics = [

    {
      title: "My Resumes",
      value: resumeCount,
      description: "Uploaded documents",
      icon: FileText,
      path: "/resumes",
      color: "#7c3aed",
      background: "#ede9fe",
      border: "#ddd6fe",
    },

    {
      title: "Saved Jobs",
      value: jobCount,
      description: "Target opportunities",
      icon: BriefcaseBusiness,
      path: "/jobs",
      color: "#2563eb",
      background: "#dbeafe",
      border: "#bfdbfe",
    },

    {
      title: "Skill Gap Analysis",
      value: "Explore",
      description: "Discover missing skills",
      icon: ChartNoAxesCombined,
      path: "/skill-gap",
      color: "#059669",
      background: "#d1fae5",
      border: "#a7f3d0",
    },

    {
      title: "AI Assistant",
      value: "Ask AI",
      description: "Personalized career guidance",
      icon: Bot,
      path: "/assistant",
      color: "#c2410c",
      background: "#ffedd5",
      border: "#fed7aa",
    },

  ];


  // Quick actions

  const quickActions = [

    {
      title: "Upload Resume",
      description: "Add your latest resume",
      icon: UploadCloud,
      path: "/resumes",
      color: "#7c3aed",
      background: "#ede9fe",
    },

    {
      title: "Add Job",
      description: "Save a job description",
      icon: Plus,
      path: "/jobs",
      color: "#2563eb",
      background: "#dbeafe",
    },

    {
      title: "Analyze Skills",
      description: "Compare job requirements",
      icon: Target,
      path: "/skill-gap",
      color: "#059669",
      background: "#d1fae5",
    },

    {
      title: "Ask AI",
      description: "Get career recommendations",
      icon: Sparkles,
      path: "/assistant",
      color: "#c026d3",
      background: "#fae8ff",
    },

  ];


  // Recent resumes

  const recentResumes = [...resumes]
    .sort(
      (a, b) =>
        (Date.parse(b.uploaded_at) || 0) -
        (Date.parse(a.uploaded_at) || 0)
    )
    .slice(0, 3);


  // Recent jobs

  const recentJobs = [...jobs]
    .sort(
      (a, b) =>
        (Date.parse(b.created_at) || 0) -
        (Date.parse(a.created_at) || 0)
    )
    .slice(0, 3);


  // Workspace readiness

  const readyForAnalysis =
    resumeCount > 0 && jobCount > 0;


  return (

    <div className="career-dashboard">


      {/* Dashboard styling */}

      <style>{`

        main:has(> .career-dashboard) {
          background: #eef1f8;
          padding: clamp(16px, 2vw, 32px);
        }

        .career-dashboard {
          width: 100%;
          max-width: 1650px;
          margin: 0 auto;

          display: flex;
          flex-direction: column;
          gap: 24px;

          color: #172033;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;
        }

        .career-dashboard button {
          cursor: pointer;
          transition: all 0.22s ease;
        }

        .career-dashboard button:focus-visible {
          outline: 3px solid #8b5cf6;
          outline-offset: 3px;
        }

        .career-dashboard svg {
          flex-shrink: 0;
        }


        /* Welcome banner */

        .dashboard-hero {
          position: relative;

          overflow: hidden;

          isolation: isolate;

          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 30px;

          padding: 34px 38px;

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

        .dashboard-hero::before {
          content: "";

          position: absolute;

          width: 450px;
          height: 450px;

          right: -140px;
          top: -260px;

          border-radius: 50%;

          background: #ffffff0d;

          z-index: -1;
        }

        .dashboard-hero::after {
          content: "";

          position: absolute;

          width: 340px;
          height: 340px;

          right: 120px;
          bottom: -260px;

          border-radius: 50%;

          background: #ffffff0d;

          z-index: -1;
        }

        .hero-waves {
          position: absolute;

          width: 48%;
          height: 100%;

          right: 0;
          bottom: 0;

          opacity: 0.45;

          z-index: -1;

          pointer-events: none;
        }

        .dashboard-hero-content {
          position: relative;

          flex: 1;

          min-width: 0;

          z-index: 2;
        }

        .dashboard-date {
          display: inline-flex;

          align-items: center;

          gap: 8px;

          padding: 7px 13px;

          border-radius: 30px;

          background: #ffffff15;

          border: 1px solid #ffffff25;

          color: #ede9fe;

          font-size: 12px;

          font-weight: 500;
        }

        .dashboard-greeting {
          margin-top: 16px;

          font-size: clamp(25px, 2.3vw, 36px);

          font-weight: 750;

          letter-spacing: -1px;

          line-height: 1.2;

          overflow-wrap: anywhere;
        }

        .dashboard-greeting span {
          color: #ddd6fe;
        }

        .dashboard-description {
          margin-top: 10px;

          color: #e2dcff;

          font-size: 15px;

          line-height: 1.7;

          max-width: 570px;
        }

        .dashboard-hero-actions {
          display: flex;

          flex-wrap: wrap;

          gap: 12px;

          margin-top: 24px;
        }

        .dashboard-primary-button {
          display: inline-flex;

          justify-content: center;

          align-items: center;

          gap: 9px;

          padding: 12px 19px;

          background: white;

          color: #5b21b6;

          font-size: 14px;

          font-weight: 650;

          border-radius: 12px;

          box-shadow:
            0 4px 12px #17102d20;
        }

        .dashboard-primary-button:hover {
          background: #f5f3ff;

          transform: translateY(-2px);
        }

        .dashboard-secondary-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          padding: 12px 19px;

          background: #ffffff14;

          border: 1px solid #ffffff50;

          color: white;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 600;
        }

        .dashboard-secondary-button:hover {
          background: #ffffff28;

          transform: translateY(-2px);
        }


        /* Workspace status card */

        .dashboard-status-card {
          position: relative;

          width: 275px;

          flex-shrink: 0;

          padding: 22px;

          border: 1px solid #ffffff35;

          background: #17113942;

          backdrop-filter: blur(16px);

          border-radius: 20px;

          z-index: 2;
        }

        .dashboard-status-title {
          display: flex;

          align-items: center;

          gap: 9px;

          font-size: 15px;

          font-weight: 650;
        }

        .dashboard-status-item {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 8px;

          margin-top: 15px;

          color: #ede9fe;

          font-size: 13px;
        }

        .dashboard-status-footer {
          margin-top: 18px;

          padding-top: 15px;

          border-top: 1px solid #ffffff25;

          font-size: 12px;

          font-weight: 600;

          color: #e9e4ff;
        }


        /* Section heading */

        .dashboard-section-header {
          display: flex;

          justify-content: space-between;

          align-items: center;

          gap: 15px;

          margin-bottom: 16px;
        }

        .dashboard-section-title {
          font-size: 19px;

          font-weight: 700;

          letter-spacing: -0.5px;

          color: #172033;
        }

        .dashboard-section-description {
          margin-top: 3px;

          font-size: 13px;

          color: #64748b;
        }

        .dashboard-refresh {
          display: flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          padding: 9px 15px;

          background: white;

          color: #4c1d95;

          border: 1px solid #d7d9ea;

          border-radius: 10px;

          font-size: 13px;

          font-weight: 600;
        }

        .dashboard-refresh:hover {
          background: #ede9fe;

          border-color: #c4b5fd;
        }

        .dashboard-refresh:disabled {
          cursor: wait;

          opacity: 0.65;
        }


        /* Statistics cards */

        .dashboard-stats {
          display: grid;

          grid-template-columns:
            repeat(4, minmax(0, 1fr));

          gap: 18px;
        }

        .dashboard-stat-card {
          position: relative;

          overflow: hidden;

          background: white;

          text-align: left;

          padding: 22px;

          border-radius: 18px;

          border: 1px solid #e0e4ee;

          box-shadow:
            0 3px 8px rgba(15, 23, 42, 0.035);

          min-width: 0;
        }

        .dashboard-stat-card::after {
          content: "";

          position: absolute;

          top: 0;
          left: 20px;

          width: 48px;

          height: 3px;

          border-radius: 0 0 5px 5px;

          background: var(--card-color);
        }

        .dashboard-stat-card:hover {
          transform: translateY(-4px);

          border-color: var(--card-border);

          box-shadow:
            0 10px 25px rgba(30, 41, 59, 0.08);
        }

        .dashboard-stat-top {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 12px;
        }

        .dashboard-stat-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 46px;

          height: 46px;

          border-radius: 14px;
        }

        .dashboard-stat-arrow {
          color: #8692aa;

          transition: all 0.2s ease;
        }

        .dashboard-stat-card:hover
        .dashboard-stat-arrow {
          color: var(--card-color);

          transform: translate(2px, -2px);
        }

        .dashboard-stat-value {
          margin-top: 17px;

          font-size: 27px;

          font-weight: 750;

          color: #172033;

          letter-spacing: -0.8px;

          line-height: 1.2;
        }

        .dashboard-stat-name {
          margin-top: 8px;

          font-size: 14px;

          font-weight: 650;

          color: #344054;
        }

        .dashboard-stat-description {
          margin-top: 4px;

          color: #64748b;

          font-size: 12px;
        }


        /* Quick actions */

        .dashboard-quick-section {
          padding: 22px;

          background: #ffffff;

          border-radius: 20px;

          border: 1px solid #e0e4ee;

          box-shadow:
            0 3px 8px rgba(15, 23, 42, 0.035);
        }

        .dashboard-quick-grid {
          display: grid;

          grid-template-columns:
            repeat(4, minmax(0, 1fr));

          gap: 14px;
        }

        .dashboard-quick-button {
          display: flex;

          align-items: center;

          gap: 13px;

          background: #f8f9fd;

          border: 1px solid #e5e7f0;

          border-radius: 14px;

          padding: 16px;

          text-align: left;

          min-width: 0;
        }

        .dashboard-quick-button:hover {
          background: #f5f3ff;

          border-color: #c4b5fd;

          transform: translateY(-2px);
        }

        .dashboard-quick-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 42px;

          height: 42px;

          flex-shrink: 0;

          border-radius: 12px;
        }

        .dashboard-quick-title {
          font-size: 14px;

          font-weight: 650;

          color: #172033;
        }

        .dashboard-quick-description {
          font-size: 12px;

          color: #64748b;

          margin-top: 3px;
        }


        /* Recent content */

        .dashboard-recent-grid {
          display: grid;

          grid-template-columns:
            repeat(2, minmax(0, 1fr));

          gap: 20px;
        }

        .dashboard-list-card {
          background: white;

          border: 1px solid #e0e4ee;

          border-radius: 20px;

          overflow: hidden;

          min-width: 0;

          box-shadow:
            0 3px 8px rgba(15, 23, 42, 0.035);
        }

        .dashboard-list-header {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 10px;

          padding: 21px 23px;

          border-bottom: 1px solid #edf0f5;
        }

        .dashboard-list-title {
          display: flex;

          align-items: center;

          gap: 10px;

          font-size: 17px;

          font-weight: 700;

          color: #172033;

          letter-spacing: -0.3px;
        }

        .dashboard-view-all {
          display: flex;

          align-items: center;

          gap: 4px;

          color: #6d28d9;

          background: #f3efff;

          border-radius: 9px;

          padding: 8px 12px;

          font-size: 12px;

          font-weight: 600;

          white-space: nowrap;
        }

        .dashboard-view-all:hover {
          background: #6d28d9;

          color: white;
        }

        .dashboard-list-row {
          display: flex;

          align-items: center;

          gap: 14px;

          text-align: left;

          width: 100%;

          padding: 18px 23px;

          border-bottom: 1px solid #edf0f5;
        }

        .dashboard-list-row:last-child {
          border-bottom: none;
        }

        .dashboard-list-row:hover {
          background: #f8f7ff;
        }

        .dashboard-document-icon {
          display: flex;

          justify-content: center;

          align-items: center;

          width: 44px;

          height: 44px;

          flex-shrink: 0;

          border-radius: 12px;
        }

        .dashboard-document-title {
          font-size: 14px;

          font-weight: 600;

          color: #1e293b;

          overflow: hidden;

          white-space: nowrap;

          text-overflow: ellipsis;
        }

        .dashboard-document-meta {
          display: flex;

          align-items: center;

          gap: 6px;

          font-size: 12px;

          color: #64748b;

          margin-top: 5px;

          min-width: 0;
        }

        .dashboard-badge {
          display: inline-flex;

          align-items: center;

          gap: 5px;

          padding: 5px 10px;

          border-radius: 30px;

          font-size: 11px;

          font-weight: 600;

          white-space: nowrap;
        }

        .dashboard-empty {
          text-align: center;

          padding: 36px 20px;

          color: #64748b;
        }

        .dashboard-empty h3 {
          color: #334155;

          font-weight: 600;

          margin-top: 12px;

          font-size: 15px;
        }

        .dashboard-empty p {
          font-size: 13px;

          margin-top: 6px;
        }

        .dashboard-empty button {
          display: inline-flex;

          align-items: center;

          gap: 7px;

          margin-top: 16px;

          padding: 10px 16px;

          color: white;

          background: #7c3aed;

          border-radius: 10px;

          font-size: 13px;

          font-weight: 600;
        }

        .dashboard-empty button:hover {
          background: #6d28d9;
        }


        /* AI assistant banner */

        .dashboard-ai-banner {
          position: relative;

          overflow: hidden;

          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 22px;

          padding: 26px 30px;

          background: linear-gradient(
            115deg,
            #16172e,
            #25204c,
            #382b70
          );

          border-radius: 20px;

          color: white;
        }

        .dashboard-ai-content {
          display: flex;

          align-items: center;

          gap: 17px;
        }

        .dashboard-ai-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 54px;

          height: 54px;

          flex-shrink: 0;

          background: linear-gradient(
            135deg,
            #a855f7,
            #6d28d9
          );

          border-radius: 16px;

          box-shadow:
            0 5px 18px #7c3aed45;
        }

        .dashboard-ai-banner h3 {
          font-size: 19px;

          font-weight: 700;
        }

        .dashboard-ai-banner p {
          font-size: 13px;

          margin-top: 5px;

          color: #cdc9ed;

          line-height: 1.6;
        }

        .dashboard-ai-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 10px;

          background: #ffffff;

          color: #5b21b6;

          font-size: 14px;

          font-weight: 650;

          padding: 13px 19px;

          border-radius: 12px;

          white-space: nowrap;
        }

        .dashboard-ai-button:hover {
          background: #ede9fe;

          transform: translateY(-2px);
        }


        /* Responsive dashboard */

        @media (max-width: 1350px) {

          .dashboard-quick-grid {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .dashboard-stat-card {
            padding: 18px;
          }

          .dashboard-stat-value {
            font-size: 24px;
          }

        }

        @media (max-width: 1180px) {

          .dashboard-stats {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .dashboard-status-card {
            width: 230px;
          }

          .dashboard-hero {
            padding: 28px;
          }

          .dashboard-recent-grid {
            grid-template-columns: 1fr;
          }

        }

        @media (max-width: 768px) {

          .career-dashboard {
            gap: 18px;
          }

          .dashboard-hero {
            flex-direction: column;

            align-items: stretch;

            padding: 24px;

            gap: 22px;
          }

          .dashboard-status-card {
            width: 100%;
          }

          .dashboard-hero-actions {
            gap: 10px;
          }

          .dashboard-ai-banner {
            flex-direction: column;

            align-items: stretch;

            padding: 22px;
          }

          .dashboard-quick-section {
            padding: 17px;
          }

          .dashboard-stat-description {
            display: none;
          }

          .dashboard-quick-grid {
            grid-template-columns: 1fr;
          }

          .dashboard-list-header {
            padding: 17px;
          }

          .dashboard-list-row {
            padding: 16px;
          }

          .dashboard-list-title {
            font-size: 15px;
          }

        }

        @media (max-width: 480px) {

          .dashboard-stats {
            gap: 12px;
          }

          .dashboard-stat-card {
            padding: 15px;
          }

          .dashboard-stat-icon {
            width: 39px;
            height: 39px;
          }

          .dashboard-stat-name {
            font-size: 12px;
          }

          .dashboard-stat-value {
            font-size: 21px;
          }

          .dashboard-section-description {
            display: none;
          }

          .dashboard-badge {
            display: none;
          }

          .dashboard-primary-button,
          .dashboard-secondary-button {
            width: 100%;
          }

          .dashboard-ai-content {
            align-items: flex-start;
          }

        }

        @media (prefers-reduced-motion: reduce) {

          .career-dashboard button {
            transition: none;
          }

        }

      `}</style>


      {/* Welcome banner */}

      <Motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="dashboard-hero"
      >

        {/* Decorative wave background */}

        <svg
          className="hero-waves"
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


        {/* Welcome content */}

        <div className="dashboard-hero-content">

          <div className="dashboard-date">

            <CalendarDays size={15} />

            {today}

          </div>

          <h1 className="dashboard-greeting">

            {greeting},{" "}

            <span>
              {user?.first_name ||
                user?.username ||
                "there"}!
            </span>

          </h1>

          <p className="dashboard-description">

            Explore your opportunities, discover skill
            gaps and prepare for your next career move
            with AI-powered insights.

          </p>


          {/* Main buttons */}

          <div className="dashboard-hero-actions">

            <button
              onClick={() => navigate("/resumes")}
              className="dashboard-primary-button"
            >

              <UploadCloud size={19} />

              Upload Resume

            </button>

            <button
              onClick={() => navigate("/assistant")}
              className="dashboard-secondary-button"
            >

              <Sparkles size={18} />

              Ask AI Assistant

              <ArrowRight size={16} />

            </button>

          </div>

        </div>


        {/* Workspace status */}

        <div className="dashboard-status-card">

          <div className="dashboard-status-title">

            <Zap
              size={19}
              color="#fde68a"
            />

            Workspace status

          </div>


          <div className="dashboard-status-item">

            <span>Resume uploaded</span>

            {loading ? (

              <LoaderCircle
                size={17}
                className="animate-spin"
              />

            ) : error ? (

              <span>—</span>

            ) : resumeCount > 0 ? (

              <CheckCircle2
                size={19}
                color="#6ee7b7"
              />

            ) : (

              <span>Pending</span>

            )}

          </div>


          <div className="dashboard-status-item">

            <span>Job description added</span>

            {loading ? (

              <LoaderCircle
                size={17}
                className="animate-spin"
              />

            ) : error ? (

              <span>—</span>

            ) : jobCount > 0 ? (

              <CheckCircle2
                size={19}
                color="#6ee7b7"
              />

            ) : (

              <span>Pending</span>

            )}

          </div>


          <div className="dashboard-status-footer">

            {loading ? (

              "Checking your workspace..."

            ) : error ? (

              "Workspace status unavailable"

            ) : readyForAnalysis ? (

              <div className="flex items-center
                gap-2 text-emerald-200">

                <Sparkles size={15} />

                Ready for AI analysis

              </div>

            ) : (

              "Add your documents to begin analysis."

            )}

          </div>

        </div>

      </Motion.section>


      {/* Error notification */}

      {error && (

        <div className="flex items-center
          justify-between gap-4 rounded-xl
          border border-red-200 bg-red-50
          p-4 text-red-700">

          <div className="flex items-center gap-2">

            <AlertCircle size={19} />

            {error}

          </div>

          <button
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            className="font-semibold underline"
          >
            Retry
          </button>

        </div>

      )}


      {/* Dashboard overview */}

      <section>

        <div className="dashboard-section-header">

          <div>

            <h2 className="dashboard-section-title">
              Workspace overview
            </h2>

            <p className="dashboard-section-description">

              Your documents and career tools
              at a glance.

            </p>

          </div>

          <button
            className="dashboard-refresh"
            disabled={loading}
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
          >

            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            Refresh

          </button>

        </div>


        {/* Statistics cards */}

        <div className="dashboard-stats">

          {statistics.map((item, index) => {

            const Icon = item.icon;

            return (

              <Motion.div
                key={item.title}
                initial={{
                  opacity: 0,
                  y: 15,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.07,
                }}
                className="min-w-0"
              >

                <button
                  onClick={() => navigate(item.path)}
                  className="dashboard-stat-card
                    w-full h-full"
                  style={{
                    "--card-color": item.color,
                    "--card-border": item.border,
                  }}
                >

                  <div className="dashboard-stat-top">

                    <div
                      className="dashboard-stat-icon"
                      style={{
                        background: item.background,
                        color: item.color,
                      }}
                    >

                      <Icon size={23} />

                    </div>

                    <ArrowUpRight
                      size={21}
                      className="dashboard-stat-arrow"
                    />

                  </div>


                  <div className="dashboard-stat-value">

                    {typeof item.value === "number"
                      ? loading
                        ? "..."
                        : error
                        ? "—"
                        : item.value
                      : item.value}

                  </div>

                  <div className="dashboard-stat-name">

                    {item.title}

                  </div>

                  <div
                    className="dashboard-stat-description"
                  >

                    {item.description}

                  </div>

                </button>

              </Motion.div>

            );
          })}

        </div>

      </section>


      {/* Quick actions */}

      <section className="dashboard-quick-section">

        <div className="dashboard-section-header">

          <div>

            <h2
              className="dashboard-section-title
              flex items-center gap-2"
            >

              <Zap
                size={20}
                color="#7c3aed"
              />

              Quick actions

            </h2>

            <p className="dashboard-section-description">

              Get started with your most-used tools.

            </p>

          </div>

        </div>


        <div className="dashboard-quick-grid">

          {quickActions.map((item) => {

            const Icon = item.icon;

            return (

              <button
                key={item.title}
                onClick={() => navigate(item.path)}
                className="dashboard-quick-button"
              >

                <div
                  className="dashboard-quick-icon"
                  style={{
                    background: item.background,
                    color: item.color,
                  }}
                >

                  <Icon size={21} />

                </div>

                <div className="flex-1 min-w-0">

                  <div className="dashboard-quick-title">

                    {item.title}

                  </div>

                  <div
                    className="dashboard-quick-description"
                  >

                    {item.description}

                  </div>

                </div>

                <ChevronRight
                  size={17}
                  color="#8591a9"
                />

              </button>

            );
          })}

        </div>

      </section>


      {/* Recent resumes and jobs */}

      <div className="dashboard-recent-grid">


        {/* Recent resumes */}

        <section className="dashboard-list-card">

          <div className="dashboard-list-header">

            <h2 className="dashboard-list-title">

              <FileText
                size={21}
                color="#7c3aed"
              />

              Recent resumes

            </h2>

            <button
              className="dashboard-view-all"
              onClick={() => navigate("/resumes")}
            >

              View all

              <ChevronRight size={15} />

            </button>

          </div>


          {loading ? (

            <div className="dashboard-empty">

              <LoaderCircle
                size={30}
                className="mx-auto animate-spin
                  text-violet-600"
              />

              <p>Loading resumes...</p>

            </div>

          ) : error ? (

            <div className="dashboard-empty">

              <p>Unable to load resumes.</p>

            </div>

          ) : recentResumes.length === 0 ? (

            <div className="dashboard-empty">

              <FileText
                size={42}
                className="mx-auto text-violet-400"
              />

              <h3>No resumes uploaded</h3>

              <p>
                Upload your first resume to get started.
              </p>

              <button
                onClick={() => navigate("/resumes")}
              >

                <UploadCloud size={17} />

                Upload Resume

              </button>

            </div>

          ) : (

            recentResumes.map((resume) => (

              <button
                key={resume.id}
                className="dashboard-list-row"
                onClick={() => navigate("/resumes")}
              >

                <div
                  className="dashboard-document-icon"
                  style={{
                    background: "#ede9fe",
                    color: "#7c3aed",
                  }}
                >

                  <FileText size={22} />

                </div>

                <div className="flex-1 min-w-0">

                  <h3
                    className="dashboard-document-title"
                    title={resume.title}
                  >

                    {resume.title}

                  </h3>

                  <div
                    className="dashboard-document-meta"
                  >

                    <Clock3 size={13} />

                    {formatDate(resume.uploaded_at)}

                  </div>

                </div>

                <span
                  className="dashboard-badge
                    bg-emerald-50 text-emerald-700"
                >

                  <CheckCircle2 size={13} />

                  Uploaded

                </span>

                <ChevronRight
                  size={17}
                  color="#94a3b8"
                />

              </button>

            ))

          )}

        </section>


        {/* Recent jobs */}

        <section className="dashboard-list-card">

          <div className="dashboard-list-header">

            <h2 className="dashboard-list-title">

              <BriefcaseBusiness
                size={21}
                color="#2563eb"
              />

              Recent jobs

            </h2>

            <button
              className="dashboard-view-all"
              onClick={() => navigate("/jobs")}
            >

              View all

              <ChevronRight size={15} />

            </button>

          </div>


          {loading ? (

            <div className="dashboard-empty">

              <LoaderCircle
                size={30}
                className="mx-auto animate-spin
                  text-blue-600"
              />

              <p>Loading jobs...</p>

            </div>

          ) : error ? (

            <div className="dashboard-empty">

              <p>Unable to load jobs.</p>

            </div>

          ) : recentJobs.length === 0 ? (

            <div className="dashboard-empty">

              <BriefcaseBusiness
                size={42}
                className="mx-auto text-blue-400"
              />

              <h3>No saved jobs</h3>

              <p>
                Add a job description to begin matching.
              </p>

              <button
                onClick={() => navigate("/jobs")}
              >

                <Plus size={17} />

                Add Job

              </button>

            </div>

          ) : (

            recentJobs.map((job) => (

              <button
                key={job.id}
                className="dashboard-list-row"
                onClick={() => navigate("/jobs")}
              >

                <div
                  className="dashboard-document-icon"
                  style={{
                    background: "#dbeafe",
                    color: "#2563eb",
                  }}
                >

                  <BriefcaseBusiness size={22} />

                </div>

                <div className="flex-1 min-w-0">

                  <h3
                    className="dashboard-document-title"
                    title={job.job_title}
                  >

                    {job.job_title}

                  </h3>

                  <div
                    className="dashboard-document-meta"
                  >

                    <Building2 size={13} />

                    <span className="truncate">

                      {job.company_name ||
                        "Company not specified"}

                    </span>

                  </div>

                </div>

                <span
                  className="dashboard-badge
                    bg-blue-50 text-blue-700"
                >

                  Saved

                </span>

                <ChevronRight
                  size={17}
                  color="#94a3b8"
                />

              </button>

            ))

          )}

        </section>

      </div>


      {/* AI career coach banner */}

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
          delay: 0.2,
        }}
        className="dashboard-ai-banner"
      >

        <div className="dashboard-ai-content">

          <div className="dashboard-ai-icon">

            <BrainCircuit
              size={29}
              color="white"
            />

          </div>

          <div>

            <h3>
              Meet your AI career coach
            </h3>

            <p>

              Compare job opportunities, improve your
              resume and prepare for interviews with
              personalized AI guidance.

            </p>

          </div>

        </div>


        <button
          onClick={() => navigate("/assistant")}
          className="dashboard-ai-button"
        >

          <Sparkles size={18} />

          Start conversation

          <ArrowRight size={17} />

        </button>

      </Motion.section>

    </div>
  );
}

export default Dashboard;