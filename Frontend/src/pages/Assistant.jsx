
import { useEffect, useRef, useState } from "react";

import {
  ArrowLeft,
  Undo2,
  BrainCircuit,
  Send,
  FileText,
  BriefcaseBusiness,
  Sparkles,
  Trash2,
  LoaderCircle,
  ArrowUpRight,
  ShieldCheck,
  Target,
  GraduationCap,
  ChartNoAxesCombined,
  AlertCircle,
} from "lucide-react";

import { Link, useNavigate, useLocation, } from "react-router-dom";

import api from "../services/api";
import ChatMessage from "../components/ChatMessage";


// AI suggestion cards

const suggestions = [
  {
    icon: Target,
    title: "Compare job roles",
    description: "Find the best fit for your experience.",
    question:
      "Which selected job best matches my resume and why?",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Identify skill gaps",
    description: "Discover skills required for your target roles.",
    question:
      "What skills are missing from my resume for these jobs?",
  },
  {
    icon: GraduationCap,
    title: "Interview preparation",
    description: "Practice role-specific interview questions.",
    question:
      "Generate 10 technical interview questions based on my resume and selected jobs.",
  },
  {
    icon: FileText,
    title: "Improve my resume",
    description: "Strengthen your existing resume content.",
    question:
      "How can I improve my resume using my documented experience?",
  },
];


function Assistant() {

  const navigate = useNavigate();
  const location = useLocation();

  // Documents

  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [selectedResume, setSelectedResume] = useState(
    location.state?.resumeId
        ? String(location.state.resumeId)
        : ""
   );  
  const [selectedJobs, setSelectedJobs] = useState(
    location.state?.jobId
        ? [location.state.jobId]
        : []
   );
  // Chat

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");

  // Loading states

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // Error states

  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  // References

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const sendingRef = useRef(false);


  // Back navigation

  const handleBack = () => {

    if (
      (messages.length > 0 || question.trim()) &&
      !window.confirm(
        "Leave the assistant? Your current conversation and draft will be lost."
      )
    ) {
      return;
    }

    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/dashboard", {
        replace: true,
      });
    }
  };


  // Undo previous conversation

  const undoLastMessage = () => {

    if (sendingRef.current || messages.length < 2) {
      return;
    }

    const lastQuestion = messages.at(-2);
    const lastAnswer = messages.at(-1);

    if (
      lastQuestion.role !== "user" ||
      lastAnswer.role !== "assistant"
    ) {
      return;
    }

    if (
      question.trim() &&
      !window.confirm(
        "Replace your current draft with the previous question?"
      )
    ) {
      return;
    }

    setMessages(messages.slice(0, -2));

    setQuestion(lastQuestion.content);

    setError("");

    inputRef.current?.focus();
  };


  // Fetch resumes and job descriptions

  useEffect(() => {

    const controller = new AbortController();

    const fetchDocuments = async () => {

      try {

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

        setResumes(
          resumeResponse.data.results ??
          resumeResponse.data
        );

        setJobs(
          jobResponse.data.results ??
          jobResponse.data
        );

      } catch {

        if (!controller.signal.aborted) {
          setLoadError(
            "Unable to load your documents."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDocuments();

    return () => controller.abort();

  }, []);


  // Scroll to latest message

  useEffect(() => {

    if (messages.length > 0) {

      bottomRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });

    }

  }, [messages, sending]);


  // Clear chat

  const clearConversation = () => {

    setMessages([]);
    setQuestion("");
    setError("");

  };


  // Confirm document changes

  const canChangeDocuments = () => {

    if (messages.length === 0) {
      return true;
    }

    return window.confirm(
      "Changing documents will clear the current conversation. Continue?"
    );
  };


  // Resume selection

  const handleResumeChange = (event) => {

    if (sending || !canChangeDocuments()) {
      return;
    }

    setSelectedResume(event.target.value);

    setMessages([]);
    setError("");

  };


  // Job selection

  const handleJobSelection = (jobId) => {

    if (sending || !canChangeDocuments()) {
      return;
    }

    setMessages([]);
    setError("");

    setSelectedJobs((previous) => {

      if (previous.includes(jobId)) {
        return previous.filter(
          (id) => id !== jobId
        );
      }

      if (previous.length >= 5) {
        return previous;
      }

      return [...previous, jobId];

    });
  };


  // Send question to Django AI API

  const sendMessage = async (text) => {

    const userQuestion = text.trim();

    if (!userQuestion || sendingRef.current) {
      return;
    }

    if (!selectedResume || selectedJobs.length === 0) {

      setError(
        "Please select a resume and at least one job."
      );

      return;
    }

    if (userQuestion.length > 2000) {

      setError(
        "Question cannot exceed 2000 characters."
      );

      return;
    }

    const userMessage = {
      role: "user",
      content: userQuestion,
    };

    const previousMessages = messages;

    const history = messages.slice(-6).map(
      (message) => ({
        role: message.role,
        content: message.content.slice(0, 5000),
      })
    );

    sendingRef.current = true;

    setSending(true);
    setError("");
    setQuestion("");

    setMessages([
      ...previousMessages,
      userMessage,
    ]);

    try {

      const response = await api.post(
        "analysis/chat/",
        {
          resume_id: selectedResume,
          job_ids: selectedJobs,
          question: userQuestion,
          history,
        },
        {
          requiresAuth: true,
          timeout: 60000,
        }
      );

      const assistantMessage = {
        role: "assistant",
        content: response.data.answer,
        sources: response.data.sources ?? [],
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);

    } catch (err) {

      setMessages(previousMessages);

      setQuestion(userQuestion);

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to generate a response. Please try again."
      );

    } finally {

      sendingRef.current = false;
      setSending(false);

    }
  };


  // Enter key submission

  const handleKeyDown = (event) => {

    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {

      event.preventDefault();

      sendMessage(question);

    }
  };


  // Loading screen

  if (loading) {

    return (
      <div className="flex min-h-[60vh]
        flex-col items-center justify-center gap-4">

        <LoaderCircle
          size={42}
          className="animate-spin text-violet-600"
        />

        <p className="font-medium text-slate-600">
          Preparing your AI assistant...
        </p>

      </div>
    );
  }


  // Document loading error

  if (loadError) {

    return (
      <div className="rounded-2xl bg-white p-10
        text-center shadow-sm">

        <AlertCircle
          size={45}
          className="mx-auto mb-4 text-red-500"
        />

        <p className="text-red-600">
          {loadError}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-xl bg-violet-600
          px-5 py-3 text-white hover:bg-violet-700
          cursor-pointer"
        >
          Retry
        </button>

      </div>
    );
  }


  const ready = Boolean(
    selectedResume && selectedJobs.length
  );

  const hint = !selectedResume
    ? "Choose a resume to begin"
    : !selectedJobs.length
    ? "Select at least one job"
    : "Ask about your skills, experience or next steps...";


  return (
    <div className="lens">

      {/* Premium UI styling */}

      <style>{`

        main:has(> .lens) {
          background: #e9edf7;
          padding: clamp(12px, 1.45vw, 26px);
        }

        .lens {
          display: grid;
          gap: 18px;
          color: #171936;
          font-family: "Segoe UI", Arial, sans-serif;
          font-size: 14px;
          line-height: 1.5;
        }

        .lens .row,
        .lens .bar button,
        .lens .entry button,
        .lens .sources a,
        .lens .tile {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .lens h2 {
          font-size: 18px;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .lens svg {
          flex-shrink: 0;
        }

        .lens button:enabled {
          cursor: pointer;
        }

        .lens button:disabled {
          cursor: not-allowed;
        }

        .lens button,
        .lens a {
          transition: all 0.2s ease;
        }

        .lens :is(button,a,select,input):focus-visible {
          outline: 3px solid #419ef9;
          outline-offset: 2px;
        }

        .lens .sources,
        .lens .conversation {
          border-radius: 22px;
          box-shadow: 0 8px 24px #21235910;
          min-width: 0;
          min-height: 0;
        }


        /* Document selection panel */

        .lens .sources {
          background: linear-gradient(
            158deg,
            #302657,
            #151a38 65%
          );
          color: white;
          padding: 22px;
          overflow: auto;
          scrollbar-width: thin;
          scrollbar-color: #7564aa transparent;
        }

        .lens .tile {
          width: 42px;
          height: 42px;
          border-radius: 13px;
          justify-content: center;
          background: #ede7ff;
          color: #6630c8;
          flex: none;
        }

        .lens .sources .tile {
          background: #554586;
          color: white;
        }

        .lens .sources > label {
          display: block;
          margin: 24px 0 9px;
          font-weight: 600;
        }

        .lens select {
          width: 100%;
          background: white;
          color: #191837;
          border-radius: 10px;
          padding: 12px;
          font-weight: 500;
          cursor: pointer;
        }

        .lens .sources a {
          border: 1px solid #9584cd;
          background: #473a7c;
          min-height: 40px;
          justify-content: center;
          margin-top: 10px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 13px;
          color: white;
        }

        .lens .sources a:hover {
          background: #7153cd;
        }

        .lens .jobsLabel {
          border-top: 1px solid #ffffff33;
          margin: 20px 0 12px;
          padding-top: 18px;
          font-weight: 600;
        }

        .lens .jobsLabel span {
          margin-left: auto;
          padding: 3px 10px;
          border-radius: 30px;
          background: #53458d;
          font-size: 12px;
        }

        .lens .choices {
          display: grid;
          gap: 8px;
        }

        .lens .choices label {
          display: flex;
          gap: 10px;
          align-items: center;
          padding: 12px;
          border-radius: 12px;
          border: 1px solid #66658b;
          background: #ffffff0d;
          font-weight: 600;
          cursor: pointer;
          overflow-wrap: anywhere;
          transition: all 0.2s ease;
        }

        .lens .choices input {
          width: 17px;
          height: 17px;
          accent-color: #6630da;
          flex: none;
          cursor: pointer;
        }

        .lens .choices label:hover {
          border-color: #c4b5fd;
          background: #ffffff18;
        }

        .lens .choices label:has(:checked) {
          background: #e9e4ff;
          color: #252045;
          border-color: #bba7ff;
        }

        .lens .choices small,
        .lens .choices em {
          display: block;
          font-style: normal;
          font-size: 12px;
          opacity: 0.85;
          font-weight: 400;
        }

        .lens .choices small {
          font-weight: bold;
          color: #5727bc;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .lens .privacy {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #d6d6f4;
          font-size: 12px;
          line-height: 1.6;
          margin-top: 22px;
        }


        /* Chat container */

        .lens .conversation {
          display: flex;
          flex-direction: column;
          background: white;
          overflow: hidden;
          border: 1px solid #d2d5e9;
          container-type: inline-size;
        }

        .lens .bar {
          padding: 14px 20px;
          border-bottom: 1px solid #dadeee;
          flex-shrink: 0;
          background: white;
        }

        .lens .brand {
          flex: 1;
          line-height: 1.25;
        }

        .lens .brand small {
          color: #60667e;
        }

        .lens .bar button {
          border-radius: 10px;
          color: #5121b7;
          border: 1px solid #bbabe9;
          padding: 10px 13px;
          background: #f1eaff;
          font-weight: 600;
        }

        .lens .bar button:enabled:hover {
          background: #6d28d9;
          color: white;
          border-color: #6d28d9;
        }

        .lens .bar .clear {
          color: #a61c42;
          background: #fff0f4;
          border-color: #e9aebb;
        }

        .lens .bar .clear:enabled:hover {
          background: #dc2626;
          border-color: #dc2626;
          color: white;
        }

        .lens .bar button:disabled {
          background: #e8ecf5;
          color: #545c76;
          border-color: #c1c6d8;
        }


        /* Chat messages area */

        .lens .thread {
          background: linear-gradient(
            145deg,
            #f1eeff,
            #e5ebfa
          );
          overflow: auto;
          padding: clamp(12px, 2.2cqw, 28px);
          height: 58dvh;
          min-height: 0;
          scrollbar-width: thin;
          scrollbar-color: #b3a8de transparent;
          container-type: size;
        }

        .lens .thread > div:not(.intro) {
          max-width: 920px;
          margin: 0 auto 18px;
        }

        .lens .thread > div:last-child {
          margin-bottom: 0;
        }

        .lens .thread .rounded-tl-sm {
          font-size: 15px;
          line-height: 1.8;
        }

        .lens .thread button:not(.prompts button) {
          background: white;
          color: #45228f;
          padding: 6px 10px;
          border: 1px solid #afa4de;
          border-radius: 9px;
        }


        /* Welcome screen */

        .lens .intro {
          min-height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          max-width: 960px;
          margin: auto;
          gap: 16px;
        }

        .lens .hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          background: linear-gradient(
            115deg,
            #35207f,
            #6433d7 58%,
            #424bdd
          );
          color: white;
          padding: clamp(22px, 4cqw, 44px);
          border-radius: 20px;
          box-shadow: 0 8px 24px #6035cc24;
        }

        .lens .hero > svg {
          position: absolute;
          right: 0;
          bottom: 0;
          width: 48%;
          height: 100%;
          z-index: -1;
        }

        .lens .hero .row {
          font-weight: 700;
          letter-spacing: 2px;
          font-size: 11px;
          color: #e7e1ff;
        }

        .lens .hero h1 {
          font-size: clamp(24px, 3.6cqw, 40px);
          font-weight: 700;
          letter-spacing: -0.045em;
          line-height: 1.15;
          margin: 14px 0 9px;
        }

        .lens .hero p {
          color: #f2edff;
          max-width: 62%;
          font-size: 15px;
        }


        /* AI suggestion cards */

        .lens .prompts {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .lens .prompts button {
          display: flex;
          align-items: center;
          gap: 13px;
          border: 1px solid #c8cbe1;
          text-align: left;
          background: white;
          padding: clamp(14px, 2cqw, 24px);
          border-radius: 16px;
          box-shadow: 0 3px 6px #21235906;
        }

        .lens .prompts button:hover {
          border-color: #7855df;
          box-shadow: 0 8px 20px #4924a120;
          transform: translateY(-3px);
        }

        .lens .prompts button > svg {
          margin-left: auto;
          color: #5943ac;
        }

        .lens .prompts strong {
          font-size: 16px;
          letter-spacing: -0.3px;
          color: #171936;
        }

        .lens .prompts small {
          display: block;
          margin-top: 4px;
          color: #565e78;
          font-size: 13px;
        }

        .lens .prompts button:nth-child(2) .tile {
          background: #d3f6ed;
          color: #00745c;
        }

        .lens .prompts button:nth-child(3) .tile {
          background: #ffebd7;
          color: #a44800;
        }

        .lens .prompts button:nth-child(4) .tile {
          background: #dfebff;
          color: #2557be;
        }


        /* Message input */

        .lens .composer {
          padding: 14px 18px 10px;
          flex-shrink: 0;
          background: white;
          border-top: 1px solid #e2e5f4;
        }

        .lens .entry {
          padding: 8px 8px 8px 16px;
          border: 1.5px solid #aca1d9;
          border-radius: 16px;
          background: #fafaff;
          transition: all 0.2s ease;
        }

        .lens .entry:focus-within {
          border-color: #6c3add;
          box-shadow: 0 0 0 3px #eee8ff;
          background: white;
        }

        .lens textarea {
          flex: 1;
          min-width: 0;
          outline: none;
          resize: none;
          font-size: 15px;
          field-sizing: content;
          max-height: 84px;
          background: transparent;
          color: #171936;
        }

        .lens textarea::placeholder {
          color: #656880;
        }

        .lens .entry button {
          background: linear-gradient(
            135deg,
            #7c3aed,
            #4f46e5
          );
          color: white;
          border-radius: 11px;
          padding: 12px 20px;
          font-weight: 600;
        }

        .lens .entry button:enabled:hover {
          box-shadow: 0 5px 15px #6d28d940;
          transform: translateY(-1px);
        }

        .lens .entry button:disabled {
          background: #565e7c;
          color: white;
        }

        .lens .note {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          color: #555e78;
          font-size: 12px;
          margin-top: 7px;
        }


        /* Desktop screen fitting */

        @media (min-width: 1024px) {

          div:has(> main > .lens) {
            height: 100dvh;
            display: flex;
            flex-direction: column;
          }

          div:has(> main > .lens) > header {
            flex: none;
          }

          main:has(> .lens) {
            flex: 1;
            min-height: 0;
          }

          .lens {
            height: 100%;
            grid-template-columns:
              clamp(256px, 19vw, 340px)
              minmax(0, 1fr);
            grid-template-rows: minmax(0, 1fr);
          }

          .lens .thread {
            height: auto;
            flex: 1;
          }

        }


        /* Smaller laptop screens */

        @container (max-height: 460px) {

          .lens .hero {
            padding: 20px 24px;
          }

          .lens .hero p {
            display: none;
          }

          .lens .hero h1 {
            margin: 8px 0 0;
          }

          .lens .prompts button {
            padding: 12px;
          }

        }

        @container (max-height: 340px) {

          .lens .prompts small,
          .lens .hero .row {
            display: none;
          }

          .lens .hero {
            padding: 12px;
          }

          .lens .hero h1 {
            margin: 0;
          }

        }


        /* Mobile responsive */

        @container (max-width: 660px) {

          .lens .prompts small,
          .lens .bar button span,
          .lens .hero p {
            display: none;
          }

          .lens .prompts strong {
            font-size: 14px;
          }

          .lens .prompts button {
            padding: 10px;
            gap: 8px;
          }

          .lens .bar {
            padding: 12px;
            gap: 6px;
          }

          .lens .bar button {
            padding: 8px;
          }

          .lens .brand h2 {
            font-size: 15px;
          }

          .lens .composer {
            padding: 10px;
          }

          .lens .entry button {
            padding: 10px;
          }

          .lens .entry > svg {
            display: none;
          }

        }

        @container (max-width: 480px) {

          .lens .prompts {
            grid-template-columns: 1fr;
            gap: 7px;
          }

          .lens .prompts .tile {
            height: 30px;
            width: 30px;
          }

          .lens .hero {
            padding: 15px;
          }

          .lens .hero > svg {
            opacity: 0.4;
          }

        }

        @media (prefers-reduced-motion: reduce) {

          .lens button,
          .lens a {
            transition: none;
          }

          .lens .prompts button:hover {
            transform: none;
          }

        }

      `}</style>


      {/* Left document panel */}

      <aside className="sources">

        <div className="row">

          <span className="tile">
            <FileText size={21} />
          </span>

          <h2>My documents</h2>

        </div>


        {/* Resume selection */}

        <label htmlFor="resume">
          Your resume
        </label>

        <select
          id="resume"
          value={selectedResume}
          onChange={handleResumeChange}
          disabled={sending}
        >

          <option value="">
            Choose a resume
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

        <Link to="/resumes">

          Manage resumes

          <ArrowUpRight size={16} />

        </Link>


        {/* Job descriptions */}

        <div className="row jobsLabel">

          <BriefcaseBusiness size={17} />

          Target jobs

          <span>
            {selectedJobs.length} / 5
          </span>

        </div>

        <div className="choices">

          {jobs.length === 0 && (

            <p className="text-sm text-violet-200">
              Add a job description to get started.
            </p>

          )}

          {jobs.map((job) => {

            const index = selectedJobs.indexOf(job.id);

            return (

              <label key={job.id}>

                <input
                  type="checkbox"
                  checked={index >= 0}
                  disabled={
                    sending ||
                    (index < 0 && selectedJobs.length >= 5)
                  }
                  onChange={() =>
                    handleJobSelection(job.id)
                  }
                />

                <span>

                  {index >= 0 && (
                    <small>
                      JOB #{index + 1}
                    </small>
                  )}

                  {job.job_title}

                  <em>
                    {job.company_name ||
                      "Company not specified"}
                  </em>

                </span>

              </label>

            );
          })}

        </div>

        <Link to="/jobs">

          Manage jobs

          <ArrowUpRight size={16} />

        </Link>


        {/* Privacy information */}

        <div className="privacy">

          <ShieldCheck size={19} />

          <p>
            Gemini receives selected document excerpts
            and recent messages. Avoid sharing sensitive
            personal information.
          </p>

        </div>

      </aside>


      {/* Main chat section */}

      <section className="conversation">


        {/* Chat header */}

        <div className="bar row">

          <button
            onClick={handleBack}
            aria-label="Go back"
            title="Go back"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="brand">

            <h2>CareerLens AI</h2>

            <small>
              Powered by Gemini
            </small>

          </div>


          {/* Undo button */}

          <button
            onClick={undoLastMessage}
            disabled={sending || messages.length < 2}
            aria-label="Undo last exchange"
            title="Undo last exchange"
          >

            <Undo2 size={17} />

            <span>Undo</span>

          </button>


          {/* Clear chat button */}

          <button
            className="clear"
            disabled={sending || messages.length === 0}
            onClick={() => {

              if (
                window.confirm(
                  "Clear this conversation?"
                )
              ) {
                clearConversation();
              }

            }}
            aria-label="Clear chat"
            title="Clear chat"
          >

            <Trash2 size={16} />

            <span>Clear chat</span>

          </button>

        </div>


        {/* Chat messages */}

        <div
          className="thread"
          role="log"
          aria-live="polite"
        >

          {messages.length === 0 && (

            <div className="intro">


              {/* Welcome banner */}

              <div className="hero">

                <svg
                  aria-hidden="true"
                  viewBox="0 0 500 200"
                  preserveAspectRatio="none"
                >

                  {Array.from(
                    { length: 33 },
                    (_, i) => (

                      <path
                        key={i}
                        d={`
                          M0 ${180 + i * 2}
                          C185 ${235 - i * 6}
                          210 ${-70 + i * 9}
                          320 ${80 + i * 3}
                          S490 ${110 - i * 8}
                          540 ${-30 + i * 3}
                        `}
                        stroke={
                          i % 4
                            ? "#cfccff"
                            : "#73fff6"
                        }
                        strokeOpacity=".42"
                        fill="none"
                      />

                    )
                  )}

                </svg>

                <div className="row">

                  <Sparkles size={16} />

                  AI CAREER COACH

                </div>

                <h1>
                  What’s your next move?
                </h1>

                <p>

                  {ready
                    ? "Choose a question or write your own below."
                    : "Select a resume and up to five jobs to get personalized career guidance."}

                </p>

              </div>


              {/* AI suggestion cards */}

              <div className="prompts">

                {suggestions.map((item) => {

                  const Icon = item.icon;

                  return (

                    <button
                      key={item.title}
                      onClick={() => {

                        if (ready) {

                          sendMessage(item.question);

                        } else {

                          setQuestion(item.question);

                          setError("");

                          document.querySelector(
                            selectedResume
                              ? ".lens .choices input"
                              : "#resume"
                          )?.focus();

                        }

                      }}
                    >

                      <span className="tile">

                        <Icon size={21} />

                      </span>

                      <span>

                        <strong>
                          {item.title}
                        </strong>

                        <small>
                          {item.description}
                        </small>

                      </span>

                      <ArrowUpRight size={18} />

                    </button>

                  );
                })}

              </div>

            </div>

          )}


          {/* Conversation messages */}

          {messages.map((message, index) => (

            <ChatMessage
              key={index}
              message={message}
            />

          ))}


          {/* AI thinking indicator */}

          {sending && (

            <div className="row text-violet-800
              font-medium bg-white rounded-xl
              px-5 py-4 shadow-sm">

              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              Analyzing your documents...

            </div>

          )}

          {messages.length > 0 && (
            <div ref={bottomRef} />
          )}

        </div>


        {/* Error notification */}

        {error && (

          <div
            role="alert"
            className="row px-4 py-3 text-sm
            text-red-800 bg-red-50"
          >

            <AlertCircle size={18} />

            {error}

          </div>

        )}


        {/* Message input section */}

        <div className="composer">

          <div className="entry row">

            <BrainCircuit
              size={23}
              color="#6840d9"
            />

            <textarea
              ref={inputRef}
              value={question}
              rows={1}
              maxLength={2000}
              disabled={sending}
              aria-label="Ask CareerLens AI"
              placeholder={hint}
              onChange={(event) =>
                setQuestion(event.target.value)
              }
              onKeyDown={handleKeyDown}
            />

            <button
              disabled={
                sending ||
                !question.trim() ||
                !ready
              }
              onClick={() => sendMessage(question)}
              aria-label="Send message"
            >

              {sending ? (

                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

              ) : (

                <Send size={18} />

              )}

              Send

            </button>

          </div>


          {/* Character count */}

          <div className="note">

            <span>

              {ready
                ? "Enter to send · Shift + Enter for a new line"
                : hint}

            </span>

            <span>
              {question.length}/2000
            </span>

          </div>

        </div>

      </section>

    </div>
  );
}

export default Assistant;