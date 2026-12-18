import {
  useEffect,
  useState,
  useMemo,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  BriefcaseBusiness,
  Building2,
  MapPin,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  CalendarDays,
  LoaderCircle,
  RefreshCw,
  CheckCircle2,
  X,
  FileText,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  List,
  ArrowDownUp,
  SlidersHorizontal,
  BrainCircuit,
  Target,
  AlertCircle,
  ChartNoAxesCombined,
} from "lucide-react";

import { motion as Motion } from "framer-motion";

import api from "../services/api";

import JobForm from "../components/JobForm";
import ViewJob from "../components/ViewJob";
import DeleteJob from "../components/DeleteJob";


function Jobs() {

  const navigate = useNavigate();


  // Job data

  const [jobs, setJobs] = useState([]);

  const [totalJobs, setTotalJobs] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");


  // Search and filters

  const [search, setSearch] = useState("");

  const [sortBy, setSortBy] = useState("newest");

  const [companyFilter, setCompanyFilter] =
    useState("");

  const [viewMode, setViewMode] = useState("grid");


  // Popup states

  const [showForm, setShowForm] = useState(false);

  const [editJob, setEditJob] = useState(null);

  const [viewJob, setViewJob] = useState(null);

  const [deleteJob, setDeleteJob] = useState(null);


  // Refresh state

  const [refreshKey, setRefreshKey] = useState(0);


  const refreshJobs = () => {

    setRefreshKey((previous) => previous + 1);

  };


  // Fetch jobs from Django

  useEffect(() => {

    const controller = new AbortController();

    const fetchJobs = async () => {

      setLoading(true);

      setError("");

      try {

        const response = await api.get(
          "jobs/",
          {
            requiresAuth: true,
            signal: controller.signal,
          }
        );

        const data = response.data;

        if (!controller.signal.aborted) {

          const jobData = data.results ?? data;

          setJobs(jobData);

          setTotalJobs(
            data.count ?? jobData.length
          );

        }

      } catch {

        if (!controller.signal.aborted) {

          setError(
            "Unable to load job descriptions."
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }
    };

    fetchJobs();

    return () => controller.abort();

  }, [refreshKey]);


  // Auto-dismiss success notification

  useEffect(() => {

    if (!success) return;

    const timer = setTimeout(() => {

      setSuccess("");

    }, 4000);

    return () => clearTimeout(timer);

  }, [success]);


  // Unique companies

  const companies = useMemo(() => {

    const companyMap = new Map();

    jobs.forEach((job) => {

      const name = job.company_name?.trim();

      if (name) {

        companyMap.set(
          name.toLowerCase(),
          name
        );

      }

    });

    return [...companyMap.values()].sort(
      (a, b) => a.localeCompare(b)
    );

  }, [jobs]);


  // Unique locations

  const totalLocations = useMemo(() => {

    return new Set(

      jobs
        .map((job) =>
          job.location?.trim().toLowerCase()
        )
        .filter(Boolean)

    ).size;

  }, [jobs]);


  // Search, filter and sort jobs

  const filteredJobs = useMemo(() => {

    const searchText =
      search.trim().toLowerCase();

    const filtered = jobs.filter((job) => {

      const matchesSearch = [

        job.job_title,
        job.company_name,
        job.location,
        job.description,

      ].some((value) =>

        String(value || "")
          .toLowerCase()
          .includes(searchText)

      );

      const matchesCompany =
        !companyFilter ||
        job.company_name?.trim().toLowerCase() ===
          companyFilter.toLowerCase();

      return matchesSearch && matchesCompany;

    });

    return filtered.sort((a, b) => {

      if (sortBy === "oldest") {

        return (
          (Date.parse(a.created_at) || 0) -
          (Date.parse(b.created_at) || 0)
        );

      }

      if (sortBy === "alphabetical") {

        return String(a.job_title || "")
          .localeCompare(
            String(b.job_title || "")
          );

      }

      return (
        (Date.parse(b.created_at) || 0) -
        (Date.parse(a.created_at) || 0)
      );

    });

  }, [jobs, search, sortBy, companyFilter]);


  // Format date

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


  // Company avatar colors

  const avatarColors = [

    {
      background: "#ede9fe",
      color: "#7c3aed",
    },

    {
      background: "#dbeafe",
      color: "#2563eb",
    },

    {
      background: "#d1fae5",
      color: "#047857",
    },

    {
      background: "#ffedd5",
      color: "#c2410c",
    },

    {
      background: "#fae8ff",
      color: "#a21caf",
    },

    {
      background: "#cffafe",
      color: "#0e7490",
    },

  ];


  const getAvatarColor = (job) => {

    const value = String(
      job.company_name || job.id
    ).toLowerCase();

    const hash = Array.from(value).reduce(
      (total, character) =>
        total + character.charCodeAt(0),
      0
    );

    return avatarColors[
      hash % avatarColors.length
    ];

  };


  // Clear filters

  const clearFilters = () => {

    setSearch("");

    setCompanyFilter("");

    setSortBy("newest");

  };


  // Add job

  const handleAdd = () => {

    setEditJob(null);

    setShowForm(true);

  };


  // Edit job

  const handleEdit = (job) => {

    setViewJob(null);

    setEditJob(job);

    setShowForm(true);

  };


  // Close form

  const closeForm = () => {

    setShowForm(false);

    setEditJob(null);

  };


  // Save success

  const handleSaveSuccess = (job, isEditing) => {

    setSuccess(

      isEditing

        ? `${job.job_title} updated successfully.`

        : `${job.job_title} added successfully.`

    );

    closeForm();

    clearFilters();

    refreshJobs();

  };


  // Delete success

  const handleDeleteSuccess = (job) => {

    setSuccess(
      `${job.job_title} deleted successfully.`
    );

    setDeleteJob(null);

    setCompanyFilter("");

    refreshJobs();

  };


  // Dashboard statistics

  const statistics = [

    {
      title: "Saved Jobs",
      value: totalJobs,
      icon: BriefcaseBusiness,
      background: "#ede9fe",
      color: "#7c3aed",
    },

    {
      title: "Companies",
      value: companies.length,
      icon: Building2,
      background: "#dbeafe",
      color: "#2563eb",
    },

    {
      title: "Locations",
      value: totalLocations,
      icon: MapPin,
      background: "#d1fae5",
      color: "#059669",
    },

  ];


  return (

    <div className="jobs-workspace">


      {/* Premium job analysis styling */}

      <style>{`

        main:has(> .jobs-workspace) {
          background: #eef1f8;
          padding: clamp(16px, 2vw, 32px);
        }

        .jobs-workspace {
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

        .jobs-workspace button {
          cursor: pointer;

          transition: all 0.22s ease;
        }

        .jobs-workspace button:disabled {
          cursor: not-allowed;

          opacity: 0.65;
        }

        .jobs-workspace svg {
          flex-shrink: 0;
        }

        .jobs-workspace button:focus-visible,
        .jobs-workspace select:focus-visible {
          outline: 3px solid #a78bfa;

          outline-offset: 3px;
        }


        /* Welcome banner */

        .jobs-hero {
          position: relative;

          isolation: isolate;

          overflow: hidden;

          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 30px;

          background: linear-gradient(
            115deg,
            #21184e 0%,
            #4926a5 42%,
            #6d36dc 72%,
            #4f46e5 100%
          );

          border-radius: 24px;

          padding: 32px 38px;

          color: white;

          box-shadow:
            0 10px 30px rgba(76,29,149,0.15);
        }

        .jobs-hero::before {
          content: "";

          position: absolute;

          width: 400px;

          height: 400px;

          background: #ffffff0d;

          border-radius: 50%;

          right: -130px;

          top: -230px;

          z-index: -1;
        }

        .jobs-hero-waves {
          position: absolute;

          right: 0;

          bottom: 0;

          width: 50%;

          height: 100%;

          opacity: 0.45;

          pointer-events: none;

          z-index: -1;
        }

        .jobs-hero-content {
          position: relative;

          flex: 1;

          min-width: 0;

          z-index: 2;
        }

        .jobs-hero-badge {
          display: inline-flex;

          align-items: center;

          gap: 8px;

          background: #ffffff17;

          border: 1px solid #ffffff30;

          border-radius: 30px;

          padding: 7px 14px;

          font-size: 12px;

          font-weight: 500;

          color: #f0ebff;
        }

        .jobs-hero-title {
          font-size: clamp(26px,2.3vw,36px);

          margin-top: 14px;

          font-weight: 750;

          letter-spacing: -0.9px;

          line-height: 1.25;
        }

        .jobs-hero-description {
          color: #e4ddff;

          max-width: 570px;

          margin-top: 10px;

          line-height: 1.7;

          font-size: 15px;
        }

        .jobs-hero-actions {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 12px;

          margin-top: 23px;
        }

        .jobs-primary-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          background: white;

          color: #5b21b6;

          padding: 13px 20px;

          font-size: 14px;

          font-weight: 650;

          border-radius: 12px;

          box-shadow:
            0 4px 12px #17102d20;
        }

        .jobs-primary-btn:hover {
          background: #f5f3ff;

          transform: translateY(-2px);
        }

        .jobs-secondary-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          background: #ffffff15;

          border: 1px solid #ffffff50;

          color: white;

          padding: 12px 20px;

          font-size: 14px;

          font-weight: 600;

          border-radius: 12px;
        }

        .jobs-secondary-btn:hover {
          background: #ffffff30;

          transform: translateY(-2px);
        }


        /* Hero feature card */

        .jobs-hero-card {
          position: relative;

          width: 290px;

          flex-shrink: 0;

          z-index: 2;

          padding: 22px;

          background: #17113942;

          border: 1px solid #ffffff35;

          backdrop-filter: blur(16px);

          border-radius: 20px;
        }

        .jobs-hero-card-title {
          display: flex;

          align-items: center;

          gap: 9px;

          font-size: 15px;

          font-weight: 650;
        }

        .jobs-hero-card-description {
          font-size: 13px;

          line-height: 1.7;

          color: #e9e4ff;

          margin-top: 10px;
        }

        .jobs-hero-card-button {
          display: flex;

          align-items: center;

          justify-content: space-between;

          width: 100%;

          margin-top: 17px;

          padding: 11px 13px;

          background: #ffffff17;

          border: 1px solid #ffffff35;

          color: white;

          border-radius: 11px;

          font-size: 13px;

          font-weight: 600;
        }

        .jobs-hero-card-button:hover {
          background: #ffffff30;
        }


        /* Success notification */

        .jobs-success {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 12px;

          background: #ecfdf5;

          border: 1px solid #a7f3d0;

          color: #047857;

          padding: 16px 20px;

          border-radius: 14px;

          font-size: 14px;

          font-weight: 500;

          overflow-wrap: anywhere;
        }


        /* Statistics */

        .jobs-stats {
          display: grid;

          grid-template-columns:
            repeat(3,minmax(0,1fr));

          gap: 18px;
        }

        .jobs-stat-card {
          position: relative;

          overflow: hidden;

          display: flex;

          align-items: center;

          gap: 17px;

          background: white;

          border: 1px solid #dfe3ee;

          padding: 21px 24px;

          border-radius: 18px;

          box-shadow:
            0 3px 8px rgba(15,23,42,0.035);
        }

        .jobs-stat-card::before {
          content: "";

          position: absolute;

          width: 4px;

          height: 45%;

          left: 0;

          top: 50%;

          transform: translateY(-50%);

          background: var(--stat-color);

          border-radius: 0 5px 5px 0;
        }

        .jobs-stat-icon {
          width: 52px;

          height: 52px;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 15px;

          flex-shrink: 0;
        }

        .jobs-stat-value {
          font-size: 28px;

          line-height: 1.2;

          color: #172033;

          font-weight: 750;

          letter-spacing: -0.6px;
        }

        .jobs-stat-title {
          color: #64748b;

          font-size: 13px;

          margin-top: 4px;

          font-weight: 500;
        }


        /* Job collection */

        .jobs-collection {
          background: white;

          border: 1px solid #dfe3ee;

          border-radius: 22px;

          padding: 25px;

          box-shadow:
            0 3px 8px rgba(15,23,42,0.035);
        }

        .jobs-heading {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 15px;

          margin-bottom: 22px;
        }

        .jobs-heading-title {
          display: flex;

          align-items: center;

          gap: 11px;

          font-size: 20px;

          font-weight: 700;

          letter-spacing: -0.45px;

          color: #172033;
        }

        .jobs-heading-description {
          margin-top: 5px;

          font-size: 13px;

          color: #64748b;
        }

        .jobs-count {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          background: #ede9fe;

          color: #6d28d9;

          padding: 4px 11px;

          font-size: 13px;

          font-weight: 700;

          border-radius: 30px;
        }

        .jobs-refresh {
          display: flex;

          align-items: center;

          gap: 8px;

          padding: 10px 15px;

          background: #f5f3ff;

          border: 1px solid #ddd6fe;

          border-radius: 11px;

          color: #6d28d9;

          font-size: 13px;

          font-weight: 600;
        }

        .jobs-refresh:hover {
          background: #7c3aed;

          border-color: #7c3aed;

          color: white;
        }


        /* Search toolbar */

        .jobs-toolbar {
          display: flex;

          align-items: center;

          gap: 12px;

          padding: 14px;

          margin-bottom: 23px;

          background: #f7f8fc;

          border: 1px solid #e7eaf3;

          border-radius: 16px;
        }

        .jobs-search {
          display: flex;

          align-items: center;

          gap: 11px;

          flex: 1;

          min-width: 0;

          background: white;

          border: 1px solid #dce1ed;

          padding: 13px 15px;

          border-radius: 11px;

          transition: all 0.2s ease;
        }

        .jobs-search:focus-within {
          border-color: #8b5cf6;

          box-shadow:
            0 0 0 3px #ede9fe;
        }

        .jobs-search input {
          width: 100%;

          min-width: 0;

          background: transparent;

          outline: none;

          font-size: 14px;

          color: #172033;
        }

        .jobs-search input::placeholder {
          color: #8491a7;
        }

        .jobs-filter {
          display: flex;

          align-items: center;

          gap: 8px;

          background: white;

          padding: 13px;

          border: 1px solid #dce1ed;

          border-radius: 11px;

          min-width: 0;
        }

        .jobs-filter select {
          color: #334155;

          background: transparent;

          outline: none;

          max-width: 160px;

          min-width: 0;

          font-size: 13px;

          font-weight: 500;

          cursor: pointer;
        }

        .jobs-view-switch {
          display: inline-flex;

          align-items: center;

          gap: 4px;

          padding: 4px;

          border: 1px solid #dce1ed;

          border-radius: 12px;

          background: white;
        }

        .jobs-view-switch button {
          width: 38px;

          height: 38px;

          display: flex;

          align-items: center;

          justify-content: center;

          color: #64748b;

          border-radius: 9px;
        }

        .jobs-view-switch button:hover {
          background: #ede9fe;

          color: #7c3aed;
        }

        .jobs-view-switch button.active {
          background: linear-gradient(
            135deg,
            #7c3aed,
            #4f46e5
          );

          color: white;

          box-shadow:
            0 3px 8px #7c3aed25;
        }


        /* Job cards */

        .jobs-grid {
          display: grid;

          grid-template-columns:
            repeat(2,minmax(0,1fr));

          gap: 19px;
        }

        .jobs-list {
          display: flex;

          flex-direction: column;

          gap: 15px;
        }

        .job-premium-card {
          position: relative;

          display: flex;

          flex-direction: column;

          min-width: 0;

          overflow: hidden;

          background: white;

          border: 1px solid #dfe3ee;

          border-radius: 19px;

          padding: 23px;

          transition:
            border-color 0.22s ease,
            box-shadow 0.22s ease;
        }

        .job-premium-card:hover {
          border-color: #c4b5fd;

          box-shadow:
            0 8px 24px rgba(76,29,149,0.08);
        }

        .job-card-header {
          display: flex;

          align-items: center;

          gap: 15px;
        }

        .job-company-avatar {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 56px;

          height: 56px;

          flex-shrink: 0;

          border-radius: 16px;

          font-size: 19px;

          font-weight: 750;

          letter-spacing: -0.5px;
        }

        .job-card-title {
          font-size: 17px;

          font-weight: 700;

          letter-spacing: -0.35px;

          color: #172033;

          overflow-wrap: anywhere;

          line-height: 1.4;
        }

        .job-card-company {
          display: flex;

          align-items: center;

          gap: 7px;

          color: #64748b;

          font-size: 13px;

          margin-top: 6px;
        }

        .job-saved-status {
          display: inline-flex;

          align-items: center;

          gap: 5px;

          padding: 6px 10px;

          background: #ecfdf5;

          color: #047857;

          border: 1px solid #d1fae5;

          border-radius: 30px;

          font-size: 11px;

          font-weight: 600;

          white-space: nowrap;
        }


        /* Job metadata */

        .job-card-meta {
          display: flex;

          flex-wrap: wrap;

          align-items: center;

          gap: 10px;

          margin-top: 19px;
        }

        .job-card-location,
        .job-card-date {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          padding: 7px 11px;

          border-radius: 9px;

          font-size: 12px;

          font-weight: 500;

          overflow-wrap: anywhere;
        }

        .job-card-location {
          background: #eff6ff;

          color: #1d4ed8;

          border: 1px solid #dbeafe;
        }

        .job-card-date {
          background: #f5f3ff;

          color: #6d28d9;

          border: 1px solid #ede9fe;
        }


        /* Job description */

        .job-card-description {
          margin-top: 19px;

          margin-bottom: 21px;

          flex: 1;
        }

        .job-description-label {
          display: flex;

          align-items: center;

          gap: 7px;

          font-weight: 650;

          font-size: 13px;

          color: #334155;
        }

        .job-description-text {
          margin-top: 9px;

          font-size: 13px;

          color: #64748b;

          line-height: 1.8;

          overflow-wrap: anywhere;

          display: -webkit-box;

          -webkit-line-clamp: 3;

          -webkit-box-orient: vertical;

          overflow: hidden;
        }


        /* Job card action buttons */

        .job-card-actions {
          display: flex;

          align-items: center;

          justify-content: space-between;

          flex-wrap: wrap;

          gap: 10px;

          border-top: 1px solid #edf0f5;

          padding-top: 17px;
        }

        .job-action-group {
          display: flex;

          align-items: center;

          gap: 9px;
        }

        .job-view-btn,
        .job-edit-btn,
        .job-delete-btn {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          font-size: 13px;

          font-weight: 600;

          border-radius: 11px;

          white-space: nowrap;
        }

        .job-view-btn {
          padding: 12px 17px;

          color: white;

          background: linear-gradient(
            120deg,
            #7c3aed,
            #5b3ada,
            #4f46e5
          );

          box-shadow:
            0 4px 12px #7c3aed20;
        }

        .job-view-btn:hover {
          transform: translateY(-2px);

          box-shadow:
            0 7px 16px #7c3aed35;
        }

        .job-edit-btn {
          padding: 11px 14px;

          background: #eff6ff;

          border: 1px solid #bfdbfe;

          color: #2563eb;
        }

        .job-edit-btn:hover {
          background: #2563eb;

          color: white;

          border-color: #2563eb;
        }

        .job-delete-btn {
          padding: 11px 14px;

          background: #fef2f2;

          border: 1px solid #fecaca;

          color: #dc2626;
        }

        .job-delete-btn:hover {
          background: #dc2626;

          color: white;

          border-color: #dc2626;
        }


        /* List view */

        .jobs-list .job-premium-card {
          display: grid;

          grid-template-columns:
            minmax(0,1fr) auto;

          align-items: center;

          column-gap: 22px;

          row-gap: 12px;

          padding: 20px;
        }

        .jobs-list .job-card-header {
          grid-column: 1;
        }

        .jobs-list .job-card-meta {
          grid-column: 1;

          margin-top: 0;
        }

        .jobs-list .job-card-description {
          display: none;
        }

        .jobs-list .job-card-actions {
          grid-column: 2;

          grid-row: 1 / 3;

          padding: 0;

          border: 0;
        }

        .jobs-list .job-saved-status {
          display: none;
        }


        /* Empty and error states */

        .jobs-empty {
          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          text-align: center;

          padding: 50px 22px;

          background: #faf9ff;

          border: 2px dashed #ddd6fe;

          border-radius: 18px;
        }

        .jobs-empty-icon {
          width: 76px;

          height: 76px;

          display: flex;

          align-items: center;

          justify-content: center;

          background: #ede9fe;

          color: #7c3aed;

          border-radius: 22px;
        }

        .jobs-empty h3 {
          color: #172033;

          margin-top: 17px;

          font-size: 19px;

          font-weight: 700;
        }

        .jobs-empty p {
          margin-top: 8px;

          color: #64748b;

          font-size: 14px;
        }

        .jobs-empty button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          margin-top: 20px;

          padding: 12px 20px;

          background: #7c3aed;

          color: white;

          font-size: 14px;

          font-weight: 600;

          border-radius: 11px;
        }

        .jobs-empty button:hover {
          background: #6d28d9;
        }


        /* AI feature banner */

        .jobs-ai-banner {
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

          color: white;

          border-radius: 20px;
        }

        .jobs-ai-content {
          display: flex;

          align-items: center;

          gap: 17px;
        }

        .jobs-ai-icon {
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
        }

        .jobs-ai-banner h3 {
          font-size: 19px;

          font-weight: 700;
        }

        .jobs-ai-banner p {
          margin-top: 5px;

          font-size: 13px;

          color: #d2c8f5;

          line-height: 1.6;
        }

        .jobs-ai-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          background: white;

          color: #5b21b6;

          padding: 13px 19px;

          border-radius: 12px;

          font-size: 14px;

          font-weight: 650;

          white-space: nowrap;
        }

        .jobs-ai-button:hover {
          background: #ede9fe;

          transform: translateY(-2px);
        }


        /* Responsive layouts */

        @media (max-width: 1350px) {

          .job-edit-btn span,
          .job-delete-btn span {
            display: none;
          }

          .jobs-toolbar {
            flex-wrap: wrap;
          }

          .jobs-search {
            flex-basis: 100%;
          }

          .jobs-filter {
            flex: 1;
          }

          .jobs-filter select {
            width: 100%;

            max-width: none;
          }

        }

        @media (max-width: 1150px) {

          .jobs-grid {
            grid-template-columns: 1fr;
          }

          .jobs-hero {
            padding: 26px;
          }

          .jobs-hero-card {
            width: 245px;
          }

          .job-edit-btn span,
          .job-delete-btn span {
            display: inline;
          }

          .jobs-list .job-edit-btn span,
          .jobs-list .job-delete-btn span {
            display: none;
          }

        }

        @media (max-width: 850px) {

          .jobs-hero {
            flex-direction: column;

            align-items: stretch;

            gap: 22px;
          }

          .jobs-hero-card {
            width: 100%;
          }

          .jobs-stat-card {
            padding: 17px;

            gap: 12px;
          }

          .jobs-stat-icon {
            width: 42px;

            height: 42px;
          }

          .jobs-stat-value {
            font-size: 23px;
          }

          .jobs-ai-banner {
            flex-direction: column;

            align-items: stretch;

            padding: 22px;
          }

          .jobs-list .job-premium-card {
            display: flex;

            align-items: stretch;
          }

          .jobs-list .job-card-actions {
            padding-top: 13px;

            border-top: 1px solid #edf0f5;
          }

        }

        @media (max-width: 650px) {

          .jobs-workspace {
            gap: 18px;
          }

          .jobs-stats {
            gap: 10px;
          }

          .jobs-stat-card {
            flex-direction: column;

            align-items: flex-start;

            padding: 15px;
          }

          .jobs-stat-title {
            font-size: 12px;
          }

          .jobs-collection {
            padding: 17px;
          }

          .jobs-heading-title {
            font-size: 17px;
          }

          .jobs-refresh span {
            display: none;
          }

          .jobs-refresh {
            padding: 11px;
          }

          .jobs-toolbar {
            padding: 10px;
          }

          .jobs-filter {
            flex-basis: 45%;
          }

          .job-premium-card {
            padding: 18px;
          }

          .job-card-title {
            font-size: 16px;
          }

          .job-company-avatar {
            width: 46px;

            height: 46px;
          }

          .job-edit-btn span,
          .job-delete-btn span {
            display: none;
          }

          .job-saved-status {
            display: none;
          }

          .jobs-ai-content {
            align-items: flex-start;
          }

        }

        @media (max-width: 480px) {

          .jobs-primary-btn,
          .jobs-secondary-btn {
            width: 100%;
          }

          .jobs-hero {
            padding: 22px;
          }

          .jobs-stat-card {
            padding: 12px;
          }

          .jobs-stat-icon {
            width: 36px;

            height: 36px;
          }

          .jobs-stat-title {
            font-size: 11px;
          }

          .jobs-filter {
            flex-basis: 100%;
          }

          .jobs-view-switch {
            width: 100%;
          }

          .jobs-view-switch button {
            flex: 1;
          }

          .job-view-btn {
            padding: 11px 13px;
          }

          .job-edit-btn,
          .job-delete-btn {
            padding: 11px;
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
        className="jobs-hero"
      >


        {/* Decorative waves */}

        <svg
          className="jobs-hero-waves"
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

        <div className="jobs-hero-content">

          <div className="jobs-hero-badge">

            <BriefcaseBusiness size={16} />

            Career Opportunities

          </div>

          <h1 className="jobs-hero-title">

            Explore your next opportunity

          </h1>

          <p className="jobs-hero-description">

            Organize job descriptions, compare role
            requirements and discover opportunities
            that match your experience.

          </p>


          <div className="jobs-hero-actions">

            <button
              onClick={handleAdd}
              className="jobs-primary-btn"
            >

              <Plus size={20} />

              Add Job Description

            </button>


            <button
              onClick={() => navigate("/assistant")}
              className="jobs-secondary-btn"
            >

              <Sparkles size={18} />

              Compare with AI

              <ArrowRight size={16} />

            </button>

          </div>

        </div>


        {/* Skill gap feature card */}

        <div className="jobs-hero-card">

          <div className="jobs-hero-card-title">

            <Target
              size={20}
              color="#a7f3d0"
            />

            Skill Gap Analysis

          </div>

          <p className="jobs-hero-card-description">

            Compare your resume with job requirements
            and identify the skills you need to improve.

          </p>

          <button
            onClick={() => navigate("/skill-gap")}
            className="jobs-hero-card-button"
          >

            Analyze your skills

            <ArrowUpRight size={17} />

          </button>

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
          role="status"
          className="jobs-success"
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


      {/* Statistics */}

      <div className="jobs-stats">

        {statistics.map((item, index) => {

          const Icon = item.icon;

          return (

            <Motion.div
              key={item.title}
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
                delay: index * 0.07,
              }}
              className="jobs-stat-card"
              style={{
                "--stat-color": item.color,
              }}
            >

              <div
                className="jobs-stat-icon"
                style={{
                  background: item.background,
                  color: item.color,
                }}
              >

                <Icon size={24} />

              </div>

              <div>

                <p className="jobs-stat-value">

                  {loading
                    ? "..."
                    : error
                    ? "—"
                    : item.value}

                </p>

                <p className="jobs-stat-title">

                  {item.title}

                </p>

              </div>

            </Motion.div>

          );

        })}

      </div>


      {/* Saved jobs collection */}

      <section className="jobs-collection">


        {/* Collection heading */}

        <div className="jobs-heading">

          <div>

            <h2 className="jobs-heading-title">

              <BriefcaseBusiness
                size={22}
                color="#7c3aed"
              />

              Saved Jobs

              <span className="jobs-count">

                {loading
                  ? "..."
                  : error
                  ? "—"
                  : totalJobs}

              </span>

            </h2>

            <p className="jobs-heading-description">

              Manage your target roles and requirements.

            </p>

          </div>


          <button
            onClick={refreshJobs}
            disabled={loading}
            className="jobs-refresh"
            aria-label="Refresh jobs"
          >

            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />

            <span>Refresh</span>

          </button>

        </div>


        {/* Search and filtering toolbar */}

        <div className="jobs-toolbar">


          {/* Search */}

          <div className="jobs-search">

            <Search
              size={19}
              color="#8491a7"
            />

            <input
              type="text"
              value={search}
              placeholder="Search jobs, companies, locations or skills..."
              aria-label="Search jobs"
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


          {/* Company filter */}

          <div className="jobs-filter">

            <SlidersHorizontal
              size={17}
              color="#7c3aed"
            />

            <select
              value={companyFilter}
              aria-label="Filter by company"
              onChange={(event) =>
                setCompanyFilter(event.target.value)
              }
            >

              <option value="">
                All Companies
              </option>

              {companies.map((company) => (

                <option
                  key={company}
                  value={company}
                >

                  {company}

                </option>

              ))}

            </select>

          </div>


          {/* Sorting */}

          <div className="jobs-filter">

            <ArrowDownUp
              size={17}
              color="#7c3aed"
            />

            <select
              value={sortBy}
              aria-label="Sort jobs"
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
                Job Title A–Z
              </option>

            </select>

          </div>


          {/* Grid and list view */}

          <div className="jobs-view-switch">

            <button
              className={
                viewMode === "grid" ? "active" : ""
              }
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              title="Grid view"
            >

              <LayoutGrid size={19} />

            </button>


            <button
              className={
                viewMode === "list" ? "active" : ""
              }
              onClick={() => setViewMode("list")}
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

              Loading your opportunities...

            </p>

          </div>


        ) : error ? (


          /* Error state */

          <div className="jobs-empty">

            <AlertCircle
              size={43}
              className="text-red-500"
            />

            <h3>Unable to load jobs</h3>

            <p role="alert">{error}</p>

            <button onClick={refreshJobs}>

              <RefreshCw size={17} />

              Try again

            </button>

          </div>


        ) : filteredJobs.length === 0 ? (


          /* Empty collection */

          <div className="jobs-empty">

            <div className="jobs-empty-icon">

              {search || companyFilter ? (

                <Search size={35} />

              ) : (

                <BriefcaseBusiness size={36} />

              )}

            </div>

            <h3>

              {search || companyFilter
                ? "No matching jobs found"
                : "Your first opportunity awaits"}

            </h3>

            <p>

              {search || companyFilter
                ? "Try a different job title, company or skill."
                : "Save a job description to start comparing opportunities."}

            </p>

            <button
              onClick={
                search || companyFilter
                  ? clearFilters
                  : handleAdd
              }
            >

              {search || companyFilter ? (

                <>

                  <X size={17} />

                  Clear filters

                </>

              ) : (

                <>

                  <Plus size={18} />

                  Add Your First Job

                </>

              )}

            </button>

          </div>


        ) : (


          /* Job cards */

          <div
            className={
              viewMode === "grid"
                ? "jobs-grid"
                : "jobs-list"
            }
          >

            {filteredJobs.map((job, index) => {

              const avatarColor =
                getAvatarColor(job);

              const initials =
                getCompanyInitials(job.company_name);

              return (

                <Motion.article
                  key={job.id}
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
                  className="job-premium-card"
                >


                  {/* Job header */}

                  <div className="job-card-header">


                    {/* Company avatar */}

                    <div
                      className="job-company-avatar"
                      style={{
                        background: avatarColor.background,
                        color: avatarColor.color,
                      }}
                    >

                      {initials || (

                        <BriefcaseBusiness size={25} />

                      )}

                    </div>


                    {/* Job details */}

                    <div className="flex-1 min-w-0">

                      <h3 className="job-card-title">

                        {job.job_title}

                      </h3>

                      <div className="job-card-company">

                        <Building2 size={15} />

                        <span className="truncate">

                          {job.company_name ||
                            "Company not specified"}

                        </span>

                      </div>

                    </div>


                    {/* Saved badge */}

                    <div className="job-saved-status">

                      <CheckCircle2 size={13} />

                      Saved

                    </div>

                  </div>


                  {/* Location and date */}

                  <div className="job-card-meta">

                    <div className="job-card-location">

                      <MapPin size={14} />

                      {job.location ||
                        "Location unspecified"}

                    </div>


                    <div className="job-card-date">

                      <CalendarDays size={14} />

                      {formatDate(job.created_at)}

                    </div>

                  </div>


                  {/* Job description */}

                  <div className="job-card-description">

                    <div className="job-description-label">

                      <FileText size={16} />

                      Job Description

                    </div>

                    <p className="job-description-text">

                      {job.description ||
                        "No description available."}

                    </p>

                  </div>


                  {/* Job action buttons */}

                  <div className="job-card-actions">


                    {/* View details */}

                    <button
                      onClick={() => setViewJob(job)}
                      className="job-view-btn"
                    >

                      <Eye size={17} />

                      View Details

                    </button>


                    <div className="job-action-group">


                      {/* Edit job */}

                      <button
                        onClick={() => handleEdit(job)}
                        className="job-edit-btn"
                        aria-label={`Edit ${job.job_title}`}
                        title="Edit job"
                      >

                        <Pencil size={17} />

                        <span>Edit</span>

                      </button>


                      {/* Delete job */}

                      <button
                        onClick={() => setDeleteJob(job)}
                        className="job-delete-btn"
                        aria-label={`Delete ${job.job_title}`}
                        title="Delete job"
                      >

                        <Trash2 size={17} />

                        <span>Delete</span>

                      </button>

                    </div>

                  </div>

                </Motion.article>

              );

            })}

          </div>

        )}


        {/* Collection summary */}

        {!loading && !error && jobs.length > 0 && (

          <div className="mt-6 flex flex-wrap
            items-center justify-between gap-3
            border-t border-slate-100 pt-5">

            <p className="text-sm text-slate-500">

              Showing{" "}

              <span className="font-semibold
                text-slate-800">

                {filteredJobs.length}

              </span>

              {" "}of{" "}

              <span className="font-semibold
                text-slate-800">

                {totalJobs}

              </span>

              {" "}jobs

            </p>


            <button
              onClick={() => navigate("/skill-gap")}
              className="inline-flex items-center
              gap-2 text-sm font-semibold
              text-violet-700 hover:text-violet-900"
            >

              <ChartNoAxesCombined size={17} />

              Analyze skill gaps

              <ArrowUpRight size={16} />

            </button>

          </div>

        )}

      </section>


      {/* AI Assistant banner */}

      <section className="jobs-ai-banner">

        <div className="jobs-ai-content">

          <div className="jobs-ai-icon">

            <BrainCircuit
              size={29}
              color="white"
            />

          </div>

          <div>

            <h3>

              Which role fits you best?

            </h3>

            <p>

              Compare up to five saved job descriptions
              against your resume and discover your
              strongest opportunities with AI.

            </p>

          </div>

        </div>


        <button
          onClick={() => navigate("/assistant")}
          className="jobs-ai-button"
        >

          <Sparkles size={18} />

          Compare with AI

          <ArrowRight size={17} />

        </button>

      </section>


      {/* Add and edit popup */}

      {showForm && (

        <JobForm
          job={editJob}
          onClose={closeForm}
          onSuccess={handleSaveSuccess}
        />

      )}


      {/* View job popup */}

      {viewJob && (

        <ViewJob
          job={viewJob}
          onClose={() => setViewJob(null)}
          onEdit={handleEdit}
        />

      )}


      {/* Delete confirmation popup */}

      {deleteJob && (

        <DeleteJob
          job={deleteJob}
          onClose={() => setDeleteJob(null)}
          onDeleted={handleDeleteSuccess}
        />

      )}

    </div>

  );
}

export default Jobs;