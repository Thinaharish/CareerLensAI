import {
  useEffect,
  useState,
  useMemo,
  useRef,
} from "react";

import {
  ChartNoAxesCombined,
  FileText,
  BriefcaseBusiness,
  Building2,
  LoaderCircle,
  CheckCircle2,
  ArrowRight,
  Trophy,
  History,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Target,
  Search,
  X,
  ArrowUpRight,
  Download,
  CalendarDays,
  BrainCircuit,
  Plus,
  Check,
  BarChart3,
} from "lucide-react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { motion as Motion } from "framer-motion";

import api from "../services/api";

import AnalysisResult from "../components/AnalysisResult";


const MAX_JOBS = 20;


// Match score colors

function getScoreColor(score) {

  if (score >= 75) return "#059669";

  if (score >= 50) return "#d97706";

  return "#dc2626";

}


// Circular score component

function MatchCircle({ score }) {

  const value = Math.min(
    100,
    Math.max(0, Number(score) || 0)
  );

  const radius = 52;

  const circumference = 2 * Math.PI * radius;

  const color = getScoreColor(value);

  return (

    <div
      className="relative flex h-36 w-36
      shrink-0 items-center justify-center"
      role="img"
      aria-label={`${value}% skill match`}
    >

      <svg
        viewBox="0 0 128 128"
        className="h-full w-full -rotate-90"
      >

        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#e9edf5"
          strokeWidth="10"
        />

        <Motion.circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{
            strokeDashoffset: circumference,
          }}
          animate={{
            strokeDashoffset:
              circumference -
              (value / 100) * circumference,
          }}
          transition={{
            duration: 1.2,
            ease: "easeOut",
          }}
        />

      </svg>

      <div className="absolute text-center">

        <p
          className="text-3xl font-bold
          tracking-tight"
          style={{ color }}
        >

          {value}%

        </p>

        <p className="mt-1 text-xs
          font-medium text-slate-500">

          Skill Match

        </p>

      </div>

    </div>

  );
}


function SkillGap() {

  const navigate = useNavigate();

  const location = useLocation();

  const resultsRef = useRef(null);

  const analyzingRef = useRef(false);

  const initializedRef = useRef(false);


  // Documents

  const [resumes, setResumes] = useState([]);

  const [jobs, setJobs] = useState([]);


  // Selected documents

  const [selectedResume, setSelectedResume] =
    useState("");

  const [selectedJobs, setSelectedJobs] =
    useState([]);


  // Analysis results

  const [results, setResults] = useState([]);

  const [history, setHistory] = useState([]);

  const [skippedJobs, setSkippedJobs] =
    useState([]);


  // Loading states

  const [loading, setLoading] = useState(true);

  const [analyzing, setAnalyzing] =
    useState(false);


  // Errors

  const [error, setError] = useState("");

  const [loadError, setLoadError] =
    useState("");

  const [historyError, setHistoryError] =
    useState("");


  // UI controls

  const [activeTab, setActiveTab] =
    useState("analysis");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [search, setSearch] = useState("");


  // Fetch resumes, jobs and history

  useEffect(() => {

    const controller = new AbortController();

    const fetchData = async () => {

      setLoading(true);

      setLoadError("");

      setHistoryError("");

      try {

        const options = {
          requiresAuth: true,
          signal: controller.signal,
        };

        const [
          resumeResponse,
          jobResponse,
          historyResponse,
        ] = await Promise.allSettled([

          api.get("resumes/", options),

          api.get("jobs/", options),

          api.get("analysis/history/", options),

        ]);

        if (controller.signal.aborted) return;

        if (
          resumeResponse.status === "rejected" ||
          jobResponse.status === "rejected"
        ) {

          throw new Error("Document loading failed");

        }

        const resumeData =
          resumeResponse.value.data.results ??
          resumeResponse.value.data;

        const jobData =
          jobResponse.value.data.results ??
          jobResponse.value.data;

        setResumes(resumeData);

        setJobs(jobData);


        // Load previous analyses

        if (historyResponse.status === "fulfilled") {

          setHistory(
            historyResponse.value.data.results ??
            historyResponse.value.data
          );

        } else {

          setHistoryError(
            "Unable to load analysis history."
          );

        }


        // Automatically select documents
        // passed from other pages

        if (!initializedRef.current) {

          const incomingJobId =
            location.state?.jobId;

          const incomingResumeId =
            location.state?.resumeId;

          const matchingJob = jobData.find(
            (job) =>
              String(job.id) === String(incomingJobId)
          );

          const matchingResume = resumeData.find(
            (resume) =>
              String(resume.id) ===
              String(incomingResumeId)
          );

          if (matchingJob) {

            setSelectedJobs([matchingJob.id]);

          }

          if (matchingResume) {

            setSelectedResume(
              String(matchingResume.id)
            );

          }

          initializedRef.current = true;

        }

      } catch {

        if (!controller.signal.aborted) {

          setLoadError(
            "Unable to load analysis data."
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    };

    fetchData();

    return () => controller.abort();

  }, [refreshKey, location.state]);


  // Selected resume information

  const currentResume = resumes.find(
    (resume) =>
      String(resume.id) === String(selectedResume)
  );


  // Search jobs

  const filteredJobs = useMemo(() => {

    const value = search.trim().toLowerCase();

    return jobs.filter((job) =>

      [
        job.job_title,
        job.company_name,
        job.location,
        job.description,
      ].some((field) =>

        String(field || "")
          .toLowerCase()
          .includes(value)

      )

    );

  }, [jobs, search]);


  // Sort analysis results by match score

  const rankedResults = useMemo(() => {

    return [...results].sort(
      (a, b) =>
        Number(b.match_score) -
        Number(a.match_score)
    );

  }, [results]);


  const bestMatch = rankedResults[0];


  // Average score

  const averageScore = useMemo(() => {

    if (!results.length) return 0;

    const total = results.reduce(
      (sum, result) =>
        sum + Number(result.match_score || 0),
      0
    );

    return Math.round(total / results.length);

  }, [results]);


  // Clear previous results

  const resetResults = () => {

    setResults([]);

    setSkippedJobs([]);

    setError("");

  };


  // Resume selection

  const handleResumeChange = (event) => {

    setSelectedResume(event.target.value);

    resetResults();

  };


  // Job selection

  const handleJobSelection = (jobId) => {

    if (analyzingRef.current) return;

    resetResults();

    setSelectedJobs((previous) => {

      if (previous.includes(jobId)) {

        return previous.filter(
          (id) => id !== jobId
        );

      }

      if (previous.length >= MAX_JOBS) {

        return previous;

      }

      return [...previous, jobId];

    });

  };


  // Select jobs

  const handleSelectAll = () => {

    if (analyzingRef.current) return;

    resetResults();

    setSelectedJobs(
      filteredJobs
        .slice(0, MAX_JOBS)
        .map((job) => job.id)
    );

  };


  // Clear selected jobs

  const clearSelection = () => {

    if (analyzingRef.current) return;

    setSelectedJobs([]);

    resetResults();

  };


  // Compare resume with job descriptions

  const handleAnalyze = async () => {

    if (analyzingRef.current) return;

    if (!selectedResume) {

      setError("Please select a resume.");

      return;

    }

    if (!selectedJobs.length) {

      setError(
        "Please select at least one job description."
      );

      return;

    }

    analyzingRef.current = true;

    setAnalyzing(true);

    resetResults();

    try {

      const response = await api.post(
        "analysis/compare/",
        {
          resume_id: selectedResume,
          job_ids: selectedJobs,
        },
        {
          requiresAuth: true,
        }
      );

      const data = response.data;

      const comparisonResults = data.results ?? [];

      setResults(comparisonResults);

      setSkippedJobs(data.skipped_jobs ?? []);

      setHistory((previous) => [

        ...comparisonResults,

        ...previous.filter(
          (oldResult) =>
            !comparisonResults.some(
              (result) =>
                result.id === oldResult.id
            )
        ),

      ]);

      if (
        comparisonResults.length === 0 &&
        !data.skipped_jobs?.length
      ) {

        setError(
          "No comparison results were returned."
        );

      }

      requestAnimationFrame(() => {

        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

      });

    } catch (err) {

      const data = err.response?.data;

      const message =
        data?.detail ||
        data?.resume_id ||
        data?.job_ids;

      const formattedMessage =
        Array.isArray(message)
          ? message[0]
          : message;

      setError(
        typeof formattedMessage === "string"
          ? formattedMessage
          : "Unable to analyze resume. Please try again."
      );

      setSkippedJobs(data?.skipped_jobs ?? []);

    } finally {

      analyzingRef.current = false;

      setAnalyzing(false);

    }

  };


  // Download comparison summary

  const downloadReport = () => {

    if (!rankedResults.length) return;

    const report = [

      "CAREERLENS AI",
      "SKILL GAP ANALYSIS REPORT",
      "========================================",
      "",
      `Resume: ${currentResume?.title || "Selected resume"}`,
      `Generated: ${new Date().toLocaleString("en-IN")}`,
      `Jobs compared: ${rankedResults.length}`,
      `Average match: ${averageScore}%`,
      "",
      "JOB COMPARISON",
      "========================================",
      "",

      ...rankedResults.flatMap((result, index) => [

        `${index + 1}. ${result.job_title}`,
        `Match score: ${result.match_score}%`,
        "",

      ]),

      "Scores reflect recognized skill overlap.",
      "They do not represent hiring probability.",

    ].join("\n");

    const blob = new Blob(
      [report],
      {
        type: "text/plain;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      "CareerLens_Skill_Analysis.txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

      URL.revokeObjectURL(url);

    }, 1000);

  };


  // Loading screen

  if (loading) {

    return (

      <div className="flex min-h-[65vh]
        flex-col items-center justify-center gap-5">

        <div className="flex h-20 w-20
          items-center justify-center rounded-3xl
          bg-violet-100">

          <LoaderCircle
            size={42}
            className="animate-spin text-violet-600"
          />

        </div>

        <p className="font-medium text-slate-600">

          Preparing your analysis workspace...

        </p>

      </div>

    );

  }


  // Loading error

  if (loadError) {

    return (

      <div className="flex flex-col items-center
        rounded-3xl border border-slate-200
        bg-white p-12 text-center">

        <AlertCircle
          size={43}
          className="text-red-500"
        />

        <p className="mt-4 text-slate-600">

          {loadError}

        </p>

        <button
          onClick={() =>
            setRefreshKey((previous) => previous + 1)
          }
          className="mt-5 flex items-center gap-2
          rounded-xl bg-violet-600 px-6 py-3
          font-semibold text-white
          hover:bg-violet-700 cursor-pointer"
        >

          <RefreshCw size={17} />

          Try again

        </button>

      </div>

    );

  }


  return (

    <div className="skill-workspace">


      {/* Premium UI styling */}

      <style>{`

        main:has(> .skill-workspace) {
          background: #eef1f8;
          padding: clamp(16px, 2vw, 32px);
        }

        .skill-workspace {
          width: 100%;
          max-width: 1650px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 23px;
          color: #172033;
          font-family: "Segoe UI", Arial, sans-serif;
        }

        .skill-workspace button {
          cursor: pointer;
          transition: all 0.22s ease;
        }

        .skill-workspace button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .skill-workspace svg {
          flex-shrink: 0;
        }

        .skill-workspace button:focus-visible,
        .skill-workspace select:focus-visible,
        .skill-workspace a:focus-visible {
          outline: 3px solid #a78bfa;
          outline-offset: 3px;
        }


        /* Hero banner */

        .skill-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 30px;
          padding: 32px 38px;
          border-radius: 24px;
          background: linear-gradient(
            115deg,
            #21184e,
            #4926a5,
            #6d36dc,
            #4f46e5
          );
          color: white;
          box-shadow:
            0 10px 30px rgba(76,29,149,0.15);
        }

        .skill-hero-waves {
          position: absolute;
          right: 0;
          bottom: 0;
          width: 50%;
          height: 100%;
          opacity: 0.45;
          pointer-events: none;
          z-index: -1;
        }

        .skill-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 14px;
          border-radius: 30px;
          background: #ffffff17;
          border: 1px solid #ffffff30;
          font-size: 12px;
          font-weight: 500;
        }

        .skill-hero h1 {
          margin-top: 14px;
          font-size: clamp(26px,2.3vw,36px);
          font-weight: 750;
          letter-spacing: -0.9px;
          line-height: 1.25;
        }

        .skill-hero-description {
          max-width: 600px;
          margin-top: 10px;
          font-size: 15px;
          line-height: 1.7;
          color: #e4ddff;
        }

        .skill-hero-card {
          width: 285px;
          flex-shrink: 0;
          padding: 22px;
          border-radius: 19px;
          background: #17113942;
          border: 1px solid #ffffff35;
          backdrop-filter: blur(16px);
        }

        .skill-hero-card button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          margin-top: 15px;
          padding: 11px 13px;
          background: #ffffff17;
          color: white;
          border: 1px solid #ffffff35;
          border-radius: 11px;
          font-size: 13px;
          font-weight: 600;
        }

        .skill-hero-card button:hover {
          background: #ffffff30;
        }


        /* Navigation tabs */

        .skill-tabs {
          display: flex;
          align-items: center;
          gap: 6px;
          width: fit-content;
          padding: 6px;
          border-radius: 15px;
          background: white;
          border: 1px solid #dfe3ee;
          box-shadow:
            0 3px 8px rgba(15,23,42,0.035);
        }

        .skill-tab {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 12px 22px;
          font-size: 14px;
          color: #64748b;
          font-weight: 600;
          border-radius: 11px;
        }

        .skill-tab:hover {
          background: #f5f3ff;
          color: #6d28d9;
        }

        .skill-tab.active {
          background: linear-gradient(
            120deg,
            #7c3aed,
            #4f46e5
          );
          color: white;
          box-shadow: 0 4px 10px #7c3aed25;
        }


        /* Document selection */

        .skill-selection-grid {
          display: grid;
          grid-template-columns:
            minmax(0,0.85fr) minmax(0,1.15fr);
          gap: 20px;
          align-items: stretch;
        }

        .skill-panel {
          min-width: 0;
          background: white;
          border: 1px solid #dfe3ee;
          border-radius: 21px;
          padding: 24px;
          box-shadow:
            0 3px 8px rgba(15,23,42,0.035);
        }

        .skill-panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .skill-panel-icon {
          width: 47px;
          height: 47px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          flex-shrink: 0;
          background: #ede9fe;
          color: #7c3aed;
        }

        .skill-panel-title {
          font-size: 17px;
          font-weight: 700;
          color: #172033;
          letter-spacing: -0.35px;
        }

        .skill-panel-description {
          font-size: 13px;
          color: #64748b;
          margin-top: 4px;
        }

        .skill-step {
          color: #6d28d9;
          background: #f5f3ff;
          border: 1px solid #ede9fe;
          border-radius: 8px;
          padding: 6px 10px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .skill-resume-select {
          width: 100%;
          background: #f8f9fd;
          border: 1px solid #dce1ed;
          padding: 14px 15px;
          color: #172033;
          font-size: 14px;
          font-weight: 500;
          border-radius: 12px;
          cursor: pointer;
          outline: none;
        }

        .skill-resume-select:focus {
          border-color: #8b5cf6;
          box-shadow: 0 0 0 4px #ede9fe;
        }

        .skill-selected-resume {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-top: 18px;
          background: #ecfdf5;
          border: 1px solid #a7f3d0;
          border-radius: 15px;
          padding: 18px;
        }

        .skill-empty-resume {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 25px;
          background: #faf9ff;
          border: 2px dashed #ddd6fe;
          border-radius: 15px;
          margin-top: 18px;
        }

        .skill-manage-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 17px;
          padding: 10px 14px;
          background: #f5f3ff;
          border: 1px solid #ddd6fe;
          border-radius: 10px;
          color: #6d28d9;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .skill-manage-link:hover {
          background: #7c3aed;
          color: white;
          border-color: #7c3aed;
        }


        /* Job search */

        .skill-search {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          background: #f8f9fd;
          border: 1px solid #dce1ed;
          border-radius: 12px;
          margin-bottom: 15px;
        }

        .skill-search:focus-within {
          border-color: #8b5cf6;
          box-shadow: 0 0 0 3px #ede9fe;
        }

        .skill-search input {
          flex: 1;
          min-width: 0;
          background: transparent;
          outline: none;
          font-size: 14px;
          color: #172033;
        }

        .skill-selection-controls {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 12px;
        }

        .skill-selection-controls button {
          font-size: 12px;
          font-weight: 600;
          color: #6d28d9;
        }

        .skill-selection-controls button:hover {
          text-decoration: underline;
        }

        .skill-job-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-height: 235px;
          overflow-y: auto;
          padding-right: 5px;
          scrollbar-width: thin;
          scrollbar-color: #c4b5fd transparent;
        }

        .skill-job-item {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px;
          background: #ffffff;
          border: 1px solid #dfe3ee;
          border-radius: 13px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .skill-job-item:hover {
          border-color: #a78bfa;
          background: #faf9ff;
        }

        .skill-job-item.selected {
          background: #f5f3ff;
          border-color: #8b5cf6;
          box-shadow: 0 0 0 1px #ddd6fe;
        }

        .skill-job-item input {
          width: 18px;
          height: 18px;
          accent-color: #7c3aed;
          flex-shrink: 0;
        }

        .skill-job-item:has(input:disabled) {
          cursor: not-allowed;
          opacity: 0.65;
        }

        .skill-job-name {
          font-size: 14px;
          font-weight: 650;
          color: #172033;
          overflow-wrap: anywhere;
        }

        .skill-job-company {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 5px;
          color: #64748b;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .skill-selection-progress {
          height: 6px;
          background: #e9edf5;
          overflow: hidden;
          border-radius: 30px;
          margin-top: 15px;
        }

        .skill-selection-fill {
          height: 100%;
          border-radius: 30px;
          background: linear-gradient(
            90deg,
            #7c3aed,
            #6366f1
          );
          transition: width 0.3s ease;
        }


        /* Analysis button panel */

        .skill-analyze-panel {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 22px;
          background: linear-gradient(
            115deg,
            #16172e,
            #25204c,
            #382b70
          );
          color: white;
          padding: 25px 28px;
          border-radius: 20px;
        }

        .skill-analyze-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 15px 25px;
          border-radius: 13px;
          background: white;
          color: #5b21b6;
          font-size: 15px;
          font-weight: 700;
          white-space: nowrap;
          box-shadow: 0 4px 12px #17102d25;
        }

        .skill-analyze-button:enabled:hover {
          background: #ede9fe;
          transform: translateY(-2px);
        }


        /* Result section */

        .skill-results {
          display: flex;
          flex-direction: column;
          gap: 20px;
          scroll-margin-top: 100px;
        }

        .skill-result-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          flex-wrap: wrap;
        }

        .skill-result-heading h2 {
          font-size: 22px;
          font-weight: 750;
          color: #172033;
          letter-spacing: -0.5px;
        }

        .skill-download-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: white;
          background: #7c3aed;
          padding: 12px 17px;
          border-radius: 11px;
          font-size: 13px;
          font-weight: 600;
        }

        .skill-download-btn:hover {
          background: #6d28d9;
        }

        .skill-result-grid {
          display: grid;
          grid-template-columns:
            minmax(0,1fr) minmax(0,1fr);
          gap: 20px;
        }

        .skill-best-match {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: white;
          border: 1px solid #dfe3ee;
          border-radius: 21px;
          padding: 25px;
          box-shadow:
            0 3px 8px rgba(15,23,42,0.035);
        }

        .skill-best-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: #fef3c7;
          color: #92400e;
          padding: 7px 12px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 650;
        }

        .skill-best-title {
          margin-top: 14px;
          font-size: 22px;
          font-weight: 750;
          color: #172033;
          letter-spacing: -0.5px;
          overflow-wrap: anywhere;
        }

        .skill-chart {
          background: white;
          border: 1px solid #dfe3ee;
          border-radius: 21px;
          padding: 25px;
          min-width: 0;
        }

        .skill-chart-list {
          display: flex;
          flex-direction: column;
          gap: 17px;
          max-height: 240px;
          overflow-y: auto;
          padding-right: 5px;
          scrollbar-width: thin;
          margin-top: 20px;
        }

        .skill-chart-track {
          height: 9px;
          background: #e9edf5;
          border-radius: 30px;
          overflow: hidden;
          margin-top: 8px;
        }

        .skill-chart-fill {
          height: 100%;
          border-radius: 30px;
        }


        /* Empty state */

        .skill-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: white;
          border: 1px solid #dfe3ee;
          border-radius: 20px;
          padding: 55px 25px;
          text-align: center;
        }


        /* Mobile responsive */

        @media (max-width: 1200px) {

          .skill-result-grid {
            grid-template-columns: 1fr;
          }

          .skill-hero {
            padding: 27px;
          }

        }

        @media (max-width: 950px) {

          .skill-selection-grid {
            grid-template-columns: 1fr;
          }

          .skill-hero {
            flex-direction: column;
            align-items: stretch;
            gap: 20px;
          }

          .skill-hero-card {
            width: 100%;
          }

          .skill-analyze-panel {
            flex-direction: column;
            align-items: stretch;
          }

        }

        @media (max-width: 640px) {

          .skill-workspace {
            gap: 17px;
          }

          .skill-panel {
            padding: 17px;
          }

          .skill-hero {
            padding: 22px;
          }

          .skill-tabs {
            width: 100%;
          }

          .skill-tab {
            flex: 1;
            font-size: 13px;
            padding: 11px 10px;
          }

          .skill-panel-icon {
            width: 41px;
            height: 41px;
          }

          .skill-panel-title {
            font-size: 16px;
          }

          .skill-panel-description {
            font-size: 12px;
          }

          .skill-best-match {
            flex-direction: column-reverse;
            align-items: center;
            text-align: center;
            padding: 20px;
          }

          .skill-chart {
            padding: 19px;
          }

          .skill-analyze-panel {
            padding: 20px;
          }

          .skill-analyze-button {
            width: 100%;
          }

        }

      `}</style>


      {/* Welcome banner */}

      <Motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="skill-hero"
      >

        <svg
          className="skill-hero-waves"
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


        <div>

          <div className="skill-hero-badge">

            <ChartNoAxesCombined size={16} />

            Career Intelligence

          </div>

          <h1>Skill Gap Analysis</h1>

          <p className="skill-hero-description">

            Discover where your skills match,
            identify missing requirements and find
            the roles that suit your experience.

          </p>

        </div>


        <div className="skill-hero-card">

          <div className="flex items-center
            gap-2 font-semibold">

            <BrainCircuit
              size={21}
              color="#ddd6fe"
            />

            AI Career Assistant

          </div>

          <p className="mt-3 text-sm
            leading-6 text-violet-100">

            Get personalized learning suggestions
            and interview preparation guidance.

          </p>

          <button
            onClick={() => navigate("/assistant")}
          >

            Ask CareerLens AI

            <ArrowUpRight size={17} />

          </button>

        </div>

      </Motion.section>


      {/* Navigation tabs */}

      <div className="skill-tabs">

        <button
          className={`skill-tab ${
            activeTab === "analysis" ? "active" : ""
          }`}
          aria-pressed={activeTab === "analysis"}
          onClick={() => setActiveTab("analysis")}
        >

          <ChartNoAxesCombined size={18} />

          New Analysis

        </button>


        <button
          className={`skill-tab ${
            activeTab === "history" ? "active" : ""
          }`}
          aria-pressed={activeTab === "history"}
          onClick={() => setActiveTab("history")}
          disabled={analyzing}
        >

          <History size={18} />

          History

          <span className="text-xs">
            ({history.length})
          </span>

        </button>

      </div>


      {/* New analysis */}

      {activeTab === "analysis" && (

        <>


          {/* Selection panels */}

          <div className="skill-selection-grid">


            {/* Resume selection */}

            <section className="skill-panel">

              <div className="skill-panel-heading">

                <div className="flex items-center gap-3">

                  <div className="skill-panel-icon">

                    <FileText size={23} />

                  </div>

                  <div>

                    <h2 className="skill-panel-title">

                      Select Resume

                    </h2>

                    <p className="skill-panel-description">

                      Choose a resume to analyze

                    </p>

                  </div>

                </div>

                <span className="skill-step">

                  STEP 1

                </span>

              </div>


              {resumes.length > 0 ? (

                <>

                  <select
                    value={selectedResume}
                    onChange={handleResumeChange}
                    disabled={analyzing}
                    className="skill-resume-select"
                    aria-label="Select resume"
                  >

                    <option value="">

                      Choose your resume

                    </option>

                    {resumes.map((resume) => (

                      <option
                        key={resume.id}
                        value={resume.id}
                      >

                        {resume.title}

                      </option>

                    ))}

                  </select>


                  {currentResume ? (

                    <Motion.div
                      initial={{
                        opacity: 0,
                        y: 8,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      className="skill-selected-resume"
                    >

                      <div className="rounded-xl
                        bg-emerald-100 p-3">

                        <FileText
                          size={24}
                          color="#059669"
                        />

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate
                          font-semibold text-emerald-900">

                          {currentResume.title}

                        </p>

                        <p className="mt-1 text-xs
                          text-emerald-700">

                          Resume selected

                        </p>

                      </div>

                      <CheckCircle2
                        size={22}
                        color="#059669"
                      />

                    </Motion.div>

                  ) : (

                    <div className="skill-empty-resume">

                      <FileText
                        size={35}
                        color="#8b5cf6"
                      />

                      <h3 className="mt-3 font-semibold
                        text-slate-700">

                        No resume selected

                      </h3>

                      <p className="mt-2 text-sm
                        text-slate-500">

                        Select a resume from the dropdown
                        to begin your comparison.

                      </p>

                    </div>

                  )}

                </>

              ) : (

                <div className="skill-empty-resume">

                  <FileText
                    size={35}
                    color="#8b5cf6"
                  />

                  <h3 className="mt-3 font-semibold">

                    No resumes available

                  </h3>

                  <p className="mt-2 text-sm
                    text-slate-500">

                    Upload your first resume to continue.

                  </p>

                </div>

              )}


              <Link
                to="/resumes"
                className="skill-manage-link"
              >

                <Plus size={16} />

                Manage Resumes

                <ArrowUpRight size={15} />

              </Link>


              <div className="mt-5 flex items-start
                gap-3 rounded-xl border border-indigo-100
                bg-indigo-50 p-4">

                <Sparkles
                  size={19}
                  color="#6366f1"
                />

                <p className="text-xs leading-6
                  text-indigo-800">

                  For better comparisons, use a resume
                  that clearly lists your technical skills,
                  projects and professional experience.

                </p>

              </div>

            </section>


            {/* Job selection */}

            <section className="skill-panel">

              <div className="skill-panel-heading">

                <div className="flex items-center gap-3">

                  <div
                    className="skill-panel-icon"
                    style={{
                      background: "#dbeafe",
                      color: "#2563eb",
                    }}
                  >

                    <BriefcaseBusiness size={23} />

                  </div>

                  <div>

                    <h2 className="skill-panel-title">

                      Select Target Jobs

                    </h2>

                    <p className="skill-panel-description">

                      Compare up to 20 job descriptions

                    </p>

                  </div>

                </div>

                <span className="skill-step">

                  STEP 2

                </span>

              </div>


              {/* Job search */}

              <div className="skill-search">

                <Search
                  size={18}
                  color="#8491a7"
                />

                <input
                  type="text"
                  value={search}
                  placeholder="Search jobs, companies or skills..."
                  aria-label="Search target jobs"
                  disabled={analyzing}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />

                {search && (

                  <button
                    onClick={() => setSearch("")}
                    disabled={analyzing}
                    aria-label="Clear search"
                  >

                    <X size={17} />

                  </button>

                )}

              </div>


              <div className="skill-selection-controls">

                <span className="text-sm font-semibold
                  text-slate-700">

                  {selectedJobs.length} / {MAX_JOBS}
                  {" "}selected

                </span>

                <div className="flex gap-4">

                  <button
                    onClick={handleSelectAll}
                    disabled={
                      analyzing ||
                      filteredJobs.length === 0
                    }
                  >

                    {filteredJobs.length > MAX_JOBS
                      ? "Select first 20"
                      : "Select all shown"}

                  </button>

                  <button
                    onClick={clearSelection}
                    disabled={
                      analyzing ||
                      selectedJobs.length === 0
                    }
                  >

                    Clear

                  </button>

                </div>

              </div>


              {/* Job list */}

              <div className="skill-job-list">

                {filteredJobs.length === 0 ? (

                  <div className="rounded-xl
                    bg-slate-50 p-6 text-center
                    text-sm text-slate-500">

                    {search
                      ? "No matching jobs found."
                      : "No job descriptions available."}

                  </div>

                ) : (

                  filteredJobs.map((job) => {

                    const selected =
                      selectedJobs.includes(job.id);

                    return (

                      <label
                        key={job.id}
                        className={`skill-job-item ${
                          selected ? "selected" : ""
                        }`}
                      >

                        <input
                          type="checkbox"
                          checked={selected}
                          disabled={
                            analyzing ||
                            (
                              !selected &&
                              selectedJobs.length >= MAX_JOBS
                            )
                          }
                          onChange={() =>
                            handleJobSelection(job.id)
                          }
                        />

                        <div className="flex-1 min-w-0">

                          <p className="skill-job-name">

                            {job.job_title}

                          </p>

                          <div className="skill-job-company">

                            <Building2 size={14} />

                            {job.company_name ||
                              "Company not specified"}

                          </div>

                        </div>

                        {selected && (

                          <Check
                            size={19}
                            color="#7c3aed"
                          />

                        )}

                      </label>

                    );

                  })

                )}

              </div>


              {/* Selection progress */}

              <div className="skill-selection-progress">

                <div
                  className="skill-selection-fill"
                  style={{
                    width: `${
                      (selectedJobs.length / MAX_JOBS) * 100
                    }%`,
                  }}
                />

              </div>


              <Link
                to="/jobs"
                className="skill-manage-link"
              >

                <Plus size={16} />

                Manage Jobs

                <ArrowUpRight size={15} />

              </Link>

            </section>

          </div>


          {/* Error notification */}

          {error && (

            <div
              role="alert"
              className="flex items-center gap-3
              rounded-2xl border border-red-200
              bg-red-50 p-4 text-sm text-red-700"
            >

              <AlertCircle size={20} />

              {error}

            </div>

          )}


          {/* Analyze section */}

          <section className="skill-analyze-panel">

            <div className="flex items-center gap-4">

              <div className="rounded-2xl
                border border-white/20
                bg-white/10 p-4">

                <Target size={26} />

              </div>

              <div>

                <h3 className="text-lg font-bold">

                  {selectedResume && selectedJobs.length
                    ? "Ready to analyze your skills"
                    : "Prepare your comparison"}

                </h3>

                <p className="mt-1 text-sm
                  leading-6 text-violet-200">

                  {selectedResume ? "1 resume" : "0 resumes"}
                  {" · "}
                  {selectedJobs.length}
                  {" "}jobs selected

                </p>

              </div>

            </div>


            <button
              onClick={handleAnalyze}
              disabled={
                analyzing ||
                !selectedResume ||
                selectedJobs.length === 0
              }
              className="skill-analyze-button"
            >

              {analyzing ? (

                <>

                  <LoaderCircle
                    size={21}
                    className="animate-spin"
                  />

                  Analyzing...

                </>

              ) : (

                <>

                  <ChartNoAxesCombined size={21} />

                  Analyze Skills

                  <ArrowRight size={18} />

                </>

              )}

            </button>

          </section>


          <p className="text-center text-xs
            leading-5 text-slate-500">

            Match scores reflect recognized skills in
            your resume and selected job descriptions.
            They do not predict hiring outcomes.

          </p>


          {/* Skipped jobs */}

          {skippedJobs.length > 0 && (

            <div className="rounded-2xl border
              border-amber-200 bg-amber-50 p-5">

              <h3 className="flex items-center gap-2
                font-semibold text-amber-800">

                <AlertCircle size={19} />

                Some jobs could not be analyzed

              </h3>

              {skippedJobs.map((job) => (

                <p
                  key={job.job_id}
                  className="mt-3 text-sm
                  text-amber-700"
                >

                  {job.job_title} — {job.reason}

                </p>

              ))}

            </div>

          )}


          {/* Analysis results */}

          {rankedResults.length > 0 && (

            <div
              ref={resultsRef}
              className="skill-results"
            >


              {/* Result heading */}

              <div className="skill-result-heading">

                <div>

                  <h2>Analysis Results</h2>

                  <p className="mt-1 text-sm
                    text-slate-500">

                    {rankedResults.length} jobs compared
                    {" · "}
                    {averageScore}% average match

                  </p>

                </div>

                <button
                  onClick={downloadReport}
                  className="skill-download-btn"
                >

                  <Download size={17} />

                  Download Summary

                </button>

              </div>


              {/* Visual analytics */}

              <div className="skill-result-grid">


                {/* Best matching job */}

                <Motion.section
                  initial={{
                    opacity: 0,
                    y: 15,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="skill-best-match"
                >

                  <div className="min-w-0">

                    <div className="skill-best-label">

                      <Trophy size={17} />

                      Highest Skill Match

                    </div>

                    <h3 className="skill-best-title">

                      {bestMatch.job_title}

                    </h3>

                    <p className="mt-3 text-sm
                      leading-6 text-slate-500">

                      This role has the highest recognized
                      skill overlap among your selected
                      job descriptions.

                    </p>

                  </div>


                  <MatchCircle
                    score={bestMatch.match_score}
                  />

                </Motion.section>


                {/* Job comparison chart */}

                <section className="skill-chart">

                  <div className="flex items-center gap-3">

                    <div className="rounded-xl
                      bg-violet-100 p-3">

                      <BarChart3
                        size={22}
                        color="#7c3aed"
                      />

                    </div>

                    <h3 className="text-lg font-bold">

                      Job Comparison

                    </h3>

                  </div>


                  <div className="skill-chart-list">

                    {rankedResults.map(
                      (result, index) => {

                        const score = Number(
                          result.match_score
                        );

                        const color =
                          getScoreColor(score);

                        return (

                          <div key={result.id}>

                            <div className="flex
                              items-center justify-between
                              gap-4">

                              <span className="min-w-0
                                truncate text-sm
                                font-semibold text-slate-700">

                                {index + 1}.{" "}
                                {result.job_title}

                              </span>

                              <span
                                className="font-bold text-sm"
                                style={{ color }}
                              >

                                {score}%

                              </span>

                            </div>

                            <div className="skill-chart-track">

                              <Motion.div
                                initial={{
                                  width: 0,
                                }}
                                animate={{
                                  width: `${
                                    Math.min(
                                      100,
                                      Math.max(0, score)
                                    )
                                  }%`,
                                }}
                                transition={{
                                  duration: 0.8,
                                  delay: index * 0.04,
                                }}
                                className="skill-chart-fill"
                                style={{
                                  background: color,
                                }}
                              />

                            </div>

                          </div>

                        );

                      }
                    )}

                  </div>

                </section>

              </div>


              {/* Individual analysis results */}

              <div>

                <h2 className="mb-5 text-xl
                  font-bold text-slate-900">

                  Detailed Skill Analysis

                </h2>

                <div className="space-y-5">

                  {rankedResults.map((result, index) => (

                    <AnalysisResult
                      key={result.id}
                      result={result}
                      rank={index + 1}
                    />

                  ))}

                </div>

              </div>

            </div>

          )}

        </>

      )}


      {/* Analysis history */}

      {activeTab === "history" && (

        <div className="space-y-5">

          <div className="skill-result-heading">

            <div>

              <h2>Analysis History</h2>

              <p className="mt-1 text-sm text-slate-500">

                Review your previous skill comparisons.

              </p>

            </div>

            <button
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
              className="skill-download-btn"
            >

              <RefreshCw size={17} />

              Refresh

            </button>

          </div>


          {historyError && (

            <div className="rounded-xl border
              border-red-200 bg-red-50 p-4
              text-sm text-red-700">

              {historyError}

            </div>

          )}


          {history.length === 0 && !historyError ? (

            <div className="skill-empty-state">

              <div className="rounded-2xl
                bg-violet-100 p-5">

                <History
                  size={40}
                  color="#7c3aed"
                />

              </div>

              <h3 className="mt-5 text-xl font-bold">

                No previous analyses

              </h3>

              <p className="mt-2 text-sm text-slate-500">

                Compare your first resume to get started.

              </p>

              <button
                onClick={() => setActiveTab("analysis")}
                className="skill-download-btn mt-5"
              >

                <ChartNoAxesCombined size={18} />

                Start Analysis

              </button>

            </div>

          ) : (

            history.map((result) => (

              <div key={result.id}>

                <div className="mb-3 flex items-center
                  gap-2 text-sm text-slate-500">

                  <CalendarDays size={16} />

                  {result.created_at
                    ? new Date(
                        result.created_at
                      ).toLocaleString("en-IN")
                    : "Date unavailable"}

                </div>

                <AnalysisResult result={result} />

              </div>

            ))

          )}

        </div>

      )}

    </div>

  );

}

export default SkillGap;