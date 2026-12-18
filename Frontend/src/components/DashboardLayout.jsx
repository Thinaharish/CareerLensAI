// import { useState, useEffect } from "react";
// import { Outlet, useLocation } from "react-router-dom";

// import {
//   Menu,
//   LoaderCircle,
// } from "lucide-react";

// import Sidebar from "./Sidebar";
// import api from "../services/api";

// function DashboardLayout({ onLogout }) {

//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   const [user, setUser] = useState(null);

//   const [loading, setLoading] = useState(true);

//   const [error, setError] = useState("");

//   const location = useLocation();

//   const pageTitles = {
//   "/dashboard": "Dashboard",
//   "/resumes": "My Resumes",
//   "/jobs": "Job Analysis",
//   "/assistant": "AI Assistant",
//   "/skill-gap": "Skill Gap Analysis",
//   "/resume-builder": "Resume Builder",
//   "/interview-prep": "Interview Preparation",
//   "/settings": "Settings",
// };

//   useEffect(() => {

//     const controller = new AbortController();

//     const fetchProfile = async () => {
//       try {
//         const response = await api.get("auth/profile/", {
//           requiresAuth: true,
//           signal: controller.signal,
//         });

//         setUser(response.data);

//       } catch {
//         if (!controller.signal.aborted) {
//           setError("Unable to load your profile.");
//         }

//       } finally {
//         if (!controller.signal.aborted) {
//           setLoading(false);
//         }
//       }
//     };

//     fetchProfile();

//     return () => controller.abort();

//   }, []);

//   if (loading) {
//     return (
//       <div className="min-h-screen flex flex-col items-center
//         justify-center gap-4 bg-slate-50">

//         <LoaderCircle
//           size={42}
//           className="animate-spin text-violet-600"
//         />

//         <p className="text-slate-500">
//           Loading your workspace...
//         </p>

//       </div>
//     );
//   }

//   const initials = user
//     ? `${user.first_name?.[0] || user.username?.[0] || ""}${
//         user.last_name?.[0] || ""
//       }`.toUpperCase()
//     : "";

//   return (
//     <div className="min-h-screen bg-[#F7F8FC]">

//       {/* Sidebar */}
//       <Sidebar
//         isOpen={sidebarOpen}
//         onClose={() => setSidebarOpen(false)}
//         onLogout={onLogout}
//       />

//       {/* Main workspace */}
//       <div className="lg:ml-64">

//         {/* Header */}
//         <header className="sticky top-0 z-30
//           bg-white/95 backdrop-blur-md
//           border-b border-slate-200">

//           <div className="flex items-center justify-between
//             px-5 sm:px-8 py-5">

//             <div className="flex items-center gap-4">

//               <button
//                 onClick={() => setSidebarOpen(true)}
//                 aria-label="Open sidebar"
//                 className="lg:hidden text-slate-600
//                 cursor-pointer"
//               >
//                 <Menu size={25} />
//               </button>

//               <h2 className="text-xl font-semibold
//                 text-slate-900">
//                 {pageTitles[location.pathname] || "CareerLens AI"}
//               </h2>

//             </div>

//             {/* Profile */}
//             {user && (
//               <div className="flex items-center gap-3">

//                 <div className="hidden sm:block text-right">

//                   <p className="text-sm font-semibold
//                     text-slate-900">
//                     {user.first_name || user.username}{" "}
//                     {user.last_name}
//                   </p>

//                   <p className="text-xs text-slate-500">
//                     {user.email}
//                   </p>

//                 </div>

//                 <div className="w-11 h-11 rounded-full
//                   bg-linear-to-br from-violet-500
//                   to-indigo-600 text-white flex
//                   items-center justify-center
//                   font-semibold shadow-sm">
//                   {initials}
//                 </div>

//               </div>
//             )}

//           </div>
//         </header>

//         {/* Dynamic page content */}
//         <main className="p-5 sm:p-8 lg:p-10">

//           {error ? (
//             <div className="p-5 bg-red-50 rounded-xl
//               text-red-600">
//               {error}

//               <button
//                 onClick={() => window.location.reload()}
//                 className="ml-4 underline cursor-pointer"
//               >
//                 Retry
//               </button>
//             </div>
//           ) : (
//             <Outlet context={{ user }} />
//           )}

//         </main>

//       </div>
//     </div>
//   );
// }

// export default DashboardLayout;



import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  LoaderCircle,
  ChevronDown,
  ChevronRight,
  UserRound,
  LogOut,
  Sparkles,
  Mail,
  X,
  ShieldCheck,
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  Bot,
  ChartNoAxesCombined,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  BrainCircuit,
} from "lucide-react";

import {
  motion as Motion,
  AnimatePresence,
} from "framer-motion";

import Sidebar from "./Sidebar";

import api from "../services/api";


function DashboardLayout({ onLogout }) {

  const navigate = useNavigate();

  const location = useLocation();

  const dropdownRef = useRef(null);

  const profileButtonRef = useRef(null);

  const dialogRef = useRef(null);


  // Sidebar state

  const [sidebarOpen, setSidebarOpen] = useState(false);


  // Profile state

  const [user, setUser] = useState(null);

  const [profileOpen, setProfileOpen] = useState(false);

  const [dropdownOpen, setDropdownOpen] = useState(false);


  // Loading and error states

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);


  // Logout state

  const [logoutOpen, setLogoutOpen] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);


  // Page configuration

  const pageConfig = {

    "/dashboard": {
      title: "Dashboard",
      category: "Workspace",
      icon: LayoutDashboard,
    },

    "/resumes": {
      title: "My Resumes",
      category: "Workspace",
      icon: FileText,
    },

    "/jobs": {
      title: "Job Analysis",
      category: "Workspace",
      icon: BriefcaseBusiness,
    },

    "/assistant": {
      title: "AI Assistant",
      category: "Career Tools",
      icon: Bot,
    },

    "/skill-gap": {
      title: "Skill Gap Analysis",
      category: "Career Tools",
      icon: ChartNoAxesCombined,
    },

  };


  const currentPage = pageConfig[location.pathname] || {
    title: "CareerLens AI",
    category: "Workspace",
    icon: BrainCircuit,
  };

  const PageIcon = currentPage.icon;


  // Fetch logged-in user profile

  useEffect(() => {

    const controller = new AbortController();

    const fetchProfile = async () => {

      try {

        setLoading(true);

        setError("");

        const response = await api.get(
          "auth/profile/",
          {
            requiresAuth: true,
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {
          setUser(response.data);
        }

      } catch {

        if (!controller.signal.aborted) {

          setError(
            "Unable to load your profile. Please try again."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    };

    fetchProfile();

    return () => controller.abort();

  }, [refreshKey]);


  // Close dropdown when clicking outside

  useEffect(() => {

    const handleOutsideClick = (event) => {

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }

    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {

      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

    };

  }, []);


  // Close navigation when changing pages

  const [previousPath, setPreviousPath] = useState(
    location.pathname
  );

  if (previousPath !== location.pathname) {
    setPreviousPath(location.pathname);
    setSidebarOpen(false);
    setDropdownOpen(false);
  }


  // Escape key support

  useEffect(() => {

    const handleEscape = (event) => {

      if (event.key !== "Escape") return;

      if (dropdownOpen) {

        setDropdownOpen(false);

        profileButtonRef.current?.focus();

      }

      setSidebarOpen(false);

    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {

      document.removeEventListener(
        "keydown",
        handleEscape
      );

    };

  }, [dropdownOpen]);


  // Popup dialog

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!dialog) return;

    if (profileOpen || logoutOpen) {

      if (!dialog.open) {
        dialog.showModal();
      }

    } else if (dialog.open) {

      dialog.close();

    }

  }, [profileOpen, logoutOpen]);


  // Open profile

  const openProfile = () => {

    setDropdownOpen(false);

    setLogoutOpen(false);

    setProfileOpen(true);

  };


  // Open logout confirmation

  const openLogout = () => {

    setDropdownOpen(false);

    setSidebarOpen(false);

    setProfileOpen(false);

    setLogoutOpen(true);

  };


  // Close popup

  const closeDialog = () => {

    if (loggingOut) return;

    setProfileOpen(false);

    setLogoutOpen(false);

    profileButtonRef.current?.focus();

  };


  // Confirm logout

  const confirmLogout = async () => {

    if (loggingOut) return;

    try {

      setLoggingOut(true);

      await onLogout();

      setLogoutOpen(false);

    } finally {

      setLoggingOut(false);

    }
  };


  // User information

  const fullName =
    `${user?.first_name || ""} ${
      user?.last_name || ""
    }`.trim() ||
    user?.username ||
    "User";


  const initials = (
    (user?.first_name?.[0] ||
      user?.username?.[0] ||
      "U") +
    (user?.last_name?.[0] || "")
  ).toUpperCase();


  // Loading screen

  if (loading) {

    return (

      <div className="min-h-screen flex
        flex-col items-center justify-center
        bg-[#EEF1F8] gap-5">

        <div className="relative">

          <div
            className="w-20 h-20 rounded-3xl
            bg-linear-to-br from-violet-600
            to-indigo-600 flex items-center
            justify-center shadow-xl
            shadow-violet-200"
          >

            <BrainCircuit
              size={40}
              color="white"
            />

          </div>

          <LoaderCircle
            size={25}
            className="absolute -bottom-2
            -right-2 animate-spin bg-white
            text-violet-600 rounded-full"
          />

        </div>

        <div className="text-center">

          <h2 className="text-2xl font-bold
            tracking-tight text-slate-900">

            CareerLens{" "}

            <span className="text-violet-600">
              AI
            </span>

          </h2>

          <p className="mt-2 text-sm
            text-slate-500">

            Preparing your workspace...

          </p>

        </div>

      </div>

    );
  }


  // Error screen

  if (error) {

    return (

      <div className="min-h-screen flex
        items-center justify-center
        bg-[#EEF1F8] p-5">

        <div className="bg-white rounded-3xl
          shadow-lg border border-slate-200
          p-10 text-center max-w-md w-full">

          <div className="w-16 h-16 mx-auto
            bg-red-50 rounded-2xl flex
            items-center justify-center">

            <AlertCircle
              size={32}
              className="text-red-500"
            />

          </div>

          <h2 className="mt-5 text-xl
            font-bold text-slate-900">

            Unable to load workspace

          </h2>

          <p className="mt-3 text-sm
            text-slate-500">

            {error}

          </p>

          <button
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            className="mt-6 inline-flex
            items-center gap-2 px-6 py-3
            rounded-xl bg-violet-600
            text-white hover:bg-violet-700
            cursor-pointer transition-all"
          >

            <RefreshCw size={17} />

            Try again

          </button>

        </div>

      </div>

    );

  }


  return (

    <div className="workspace-layout
      min-h-screen">


      {/* Premium layout styles */}

      <style>{`

        .workspace-layout {
          background: #eef1f8;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;

          color: #172033;
        }

        .workspace-container {
          min-width: 0;
          min-height: 100dvh;
        }

        .workspace-header {
          position: sticky;

          top: 0;

          z-index: 30;

          background: rgba(255, 255, 255, 0.96);

          backdrop-filter: blur(18px);

          border-bottom: 1px solid #dfe3ee;

          box-shadow:
            0 2px 8px rgba(15, 23, 42, 0.025);
        }

        .workspace-header-inner {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 18px;

          padding: 14px 30px;

          min-height: 76px;
        }


        /* Page title */

        .workspace-page-info {
          display: flex;

          align-items: center;

          gap: 14px;

          min-width: 0;
        }

        .workspace-page-icon {
          width: 43px;

          height: 43px;

          display: flex;

          justify-content: center;

          align-items: center;

          border-radius: 13px;

          background: linear-gradient(
            135deg,
            #ede9fe,
            #e0e7ff
          );

          color: #6d28d9;

          border: 1px solid #ddd6fe;

          flex-shrink: 0;
        }

        .workspace-page-title {
          color: #172033;

          font-size: 20px;

          font-weight: 700;

          letter-spacing: -0.55px;

          line-height: 1.3;
        }

        .workspace-breadcrumb {
          display: flex;

          align-items: center;

          gap: 6px;

          margin-top: 3px;

          font-size: 12px;

          color: #64748b;

          font-weight: 500;
        }

        .workspace-breadcrumb button {
          color: #64748b;

          cursor: pointer;

          transition: color 0.2s ease;
        }

        .workspace-breadcrumb button:hover {
          color: #7c3aed;
        }

        .workspace-breadcrumb-current {
          color: #6d28d9;

          font-weight: 600;
        }


        /* Right navigation */

        .workspace-actions {
          display: flex;

          align-items: center;

          gap: 20px;

          flex-shrink: 0;
        }

        .workspace-ai-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          padding: 11px 17px;

          border-radius: 12px;

          background: linear-gradient(
            120deg,
            #7c3aed,
            #5b3ada,
            #4f46e5
          );

          color: white;

          font-size: 13px;

          font-weight: 600;

          border: 1px solid #ffffff20;

          box-shadow:
            0 4px 12px rgba(109, 40, 217, 0.2);

          cursor: pointer;

          transition: all 0.22s ease;

          white-space: nowrap;
        }

        .workspace-ai-button:hover {
          transform: translateY(-2px);

          box-shadow:
            0 7px 18px rgba(109, 40, 217, 0.3);
        }

        .workspace-divider {
          width: 1px;

          height: 36px;

          background: #e2e8f0;
        }


        /* Profile button */

        .workspace-profile-container {
          position: relative;
        }

        .workspace-profile-button {
          display: flex;

          align-items: center;

          gap: 12px;

          padding: 5px 8px;

          border-radius: 14px;

          border: 1px solid transparent;

          background: transparent;

          cursor: pointer;

          transition: all 0.2s ease;
        }

        .workspace-profile-button:hover {
          background: #f5f3ff;

          border-color: #ede9fe;
        }

        .workspace-profile-info {
          text-align: right;

          min-width: 0;

          max-width: 210px;
        }

        .workspace-profile-name {
          font-size: 14px;

          font-weight: 650;

          color: #172033;

          overflow: hidden;

          white-space: nowrap;

          text-overflow: ellipsis;
        }

        .workspace-profile-email {
          font-size: 12px;

          color: #64748b;

          margin-top: 3px;

          overflow: hidden;

          white-space: nowrap;

          text-overflow: ellipsis;
        }

        .workspace-avatar {
          position: relative;

          width: 43px;

          height: 43px;

          flex-shrink: 0;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 50%;

          background: linear-gradient(
            135deg,
            #a855f7,
            #7c3aed,
            #4f46e5
          );

          color: white;

          font-size: 15px;

          font-weight: 700;

          letter-spacing: 0.2px;

          box-shadow:
            0 3px 10px rgba(124, 58, 237, 0.22);

          border: 2px solid #ede9fe;
        }

        .workspace-avatar-status {
          position: absolute;

          right: 0;

          bottom: 0;

          width: 12px;

          height: 12px;

          background: #10b981;

          border-radius: 50%;

          border: 2px solid white;
        }


        /* Profile dropdown */

        .workspace-dropdown {
          position: absolute;

          top: calc(100% + 13px);

          right: 0;

          width: min(285px, calc(100vw - 32px));

          background: white;

          border-radius: 18px;

          overflow: hidden;

          border: 1px solid #e2e8f0;

          box-shadow:
            0 15px 45px rgba(15, 23, 42, 0.14);

          z-index: 60;
        }

        .workspace-dropdown-header {
          display: flex;

          align-items: center;

          gap: 12px;

          padding: 19px;

          background: linear-gradient(
            135deg,
            #f5f3ff,
            #eef2ff
          );

          border-bottom: 1px solid #e9e5fc;
        }

        .workspace-dropdown-name {
          color: #172033;

          font-size: 14px;

          font-weight: 700;

          overflow-wrap: anywhere;
        }

        .workspace-dropdown-email {
          margin-top: 4px;

          color: #64748b;

          font-size: 12px;

          overflow-wrap: anywhere;
        }

        .workspace-dropdown-items {
          padding: 9px;
        }

        .workspace-dropdown-item {
          display: flex;

          align-items: center;

          width: 100%;

          gap: 12px;

          padding: 12px;

          background: transparent;

          color: #334155;

          border-radius: 10px;

          text-align: left;

          font-size: 14px;

          font-weight: 500;

          cursor: pointer;

          transition: all 0.2s ease;
        }

        .workspace-dropdown-item:hover {
          background: #f5f3ff;

          color: #6d28d9;
        }

        .workspace-dropdown-logout {
          color: #dc2626;
        }

        .workspace-dropdown-logout:hover {
          background: #fef2f2;

          color: #dc2626;
        }

        .workspace-dropdown-divider {
          height: 1px;

          background: #edf0f5;

          margin: 7px;
        }


        /* Main content */

        .workspace-main {
          padding: 26px 30px;

          min-width: 0;
        }


        /* Popup dialog */

        .workspace-dialog {
          position: fixed;

          inset: 0;

          margin: auto;

          width: min(440px, calc(100vw - 32px));

          max-height: 90dvh;

          border: none;

          border-radius: 24px;

          padding: 0;

          background: white;

          overflow: auto;

          box-shadow:
            0 25px 80px rgba(15, 23, 42, 0.24);
        }

        .workspace-dialog::backdrop {
          background: rgba(15, 23, 42, 0.52);

          backdrop-filter: blur(5px);
        }

        .workspace-modal-banner {
          position: relative;

          padding: 26px;

          background: linear-gradient(
            120deg,
            #31205f,
            #6d28d9,
            #4f46e5
          );

          color: white;

          text-align: center;
        }

        .workspace-modal-close {
          position: absolute;

          top: 15px;

          right: 15px;

          width: 34px;

          height: 34px;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 10px;

          background: #ffffff20;

          color: white;

          cursor: pointer;
        }

        .workspace-modal-close:hover {
          background: #ffffff35;
        }

        .workspace-modal-avatar {
          width: 74px;

          height: 74px;

          background: #ffffff20;

          border: 2px solid #ffffff60;

          border-radius: 50%;

          display: flex;

          align-items: center;

          justify-content: center;

          margin: 8px auto 14px;

          font-size: 26px;

          font-weight: 700;
        }

        .workspace-modal-body {
          padding: 24px;
        }

        .workspace-profile-detail {
          display: flex;

          align-items: center;

          gap: 13px;

          padding: 15px;

          background: #f8f9fd;

          border: 1px solid #e8eaf3;

          border-radius: 13px;

          margin-bottom: 13px;
        }

        .workspace-detail-icon {
          width: 40px;

          height: 40px;

          flex-shrink: 0;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 11px;

          background: #ede9fe;

          color: #7c3aed;
        }

        .workspace-detail-label {
          font-size: 12px;

          color: #64748b;

          margin-bottom: 3px;
        }

        .workspace-detail-value {
          font-size: 14px;

          color: #172033;

          font-weight: 600;

          overflow-wrap: anywhere;
        }

        .workspace-modal-button {
          width: 100%;

          background: linear-gradient(
            120deg,
            #7c3aed,
            #4f46e5
          );

          color: white;

          padding: 13px;

          font-weight: 600;

          font-size: 14px;

          border-radius: 12px;

          margin-top: 5px;

          cursor: pointer;
        }

        .workspace-modal-button:hover {
          filter: brightness(0.95);
        }

        .workspace-header button:focus-visible,
        .workspace-dialog button:focus-visible {
          outline: 3px solid #a78bfa;
          outline-offset: 2px;
        }


        /* Mobile menu button */

        .workspace-mobile-menu {
          display: none;

          width: 40px;

          height: 40px;

          align-items: center;

          justify-content: center;

          border-radius: 11px;

          background: #ede9fe;

          color: #6d28d9;

          cursor: pointer;

          flex-shrink: 0;
        }


        /* Responsive screen */

        @media (max-width: 1023px) {

          .workspace-mobile-menu {
            display: flex;
          }

          .workspace-header-inner {
            padding: 12px 20px;

            min-height: 70px;
          }

          .workspace-main {
            padding: 20px;
          }

        }

        @media (max-width: 850px) {

          .workspace-profile-info {
            display: none;
          }

          .workspace-actions {
            gap: 12px;
          }

        }

        @media (max-width: 640px) {

          .workspace-header-inner {
            padding: 12px 14px;

            gap: 8px;

            min-height: 64px;
          }

          .workspace-breadcrumb {
            display: none;
          }

          .workspace-page-icon {
            display: none;
          }

          .workspace-page-info {
            gap: 10px;
          }

          .workspace-page-title {
            font-size: 17px;
          }

          .workspace-ai-button {
            display: none;
          }

          .workspace-divider {
            display: none;
          }

          .workspace-avatar {
            width: 37px;

            height: 37px;

            font-size: 13px;
          }

          .workspace-profile-button {
            gap: 5px;

            padding: 3px;
          }

          .workspace-main {
            padding: 14px;
          }

        }

      `}</style>


      {/* Sidebar */}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={openLogout}
      />


      {/* Main application container */}

      <div className="workspace-container lg:ml-64">


        {/* Top navigation bar */}

        <header className="workspace-header">

          <div className="workspace-header-inner">


            {/* Left side */}

            <div className="workspace-page-info">


              {/* Mobile menu */}

              <button
                className="workspace-mobile-menu"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >

                <Menu size={23} />

              </button>


              {/* Dynamic page icon */}

              <div className="workspace-page-icon">

                <PageIcon size={22} />

              </div>


              {/* Page title */}

              <div className="min-w-0">

                <h2 className="workspace-page-title">

                  {currentPage.title}

                </h2>


                {/* Breadcrumb */}

                <div className="workspace-breadcrumb">

                  <button
                    onClick={() =>
                      navigate("/dashboard")
                    }
                  >

                    CareerLens AI

                  </button>

                  <ChevronRight size={13} />

                  <span>

                    {currentPage.category}

                  </span>

                  <ChevronRight size={13} />

                  <span
                    className="workspace-breadcrumb-current"
                  >

                    {currentPage.title}

                  </span>

                </div>

              </div>

            </div>


            {/* Right side */}

            <div className="workspace-actions">


              {/* AI Assistant quick access */}

              {location.pathname !== "/assistant" && (

                <button
                  className="workspace-ai-button"
                  onClick={() =>
                    navigate("/assistant")
                  }
                >

                  <Sparkles size={17} />

                  Ask AI

                  <ArrowRight size={15} />

                </button>

              )}


              {location.pathname !== "/assistant" && (

                <div className="workspace-divider" />

              )}


              {/* Profile section */}

              <div
                className="workspace-profile-container"
                ref={dropdownRef}
              >

                <button
                  ref={profileButtonRef}
                  className="workspace-profile-button"
                  onClick={() =>
                    setDropdownOpen(!dropdownOpen)
                  }
                  aria-label="Open profile options"
                  aria-expanded={dropdownOpen}
                >


                  {/* User details */}

                  <div className="workspace-profile-info">

                    <p className="workspace-profile-name">

                      {fullName}

                    </p>

                    <p className="workspace-profile-email">

                      {user?.email}

                    </p>

                  </div>


                  {/* Profile avatar */}

                  <div className="workspace-avatar">

                    {initials}

                    <span
                      className="workspace-avatar-status"
                      title="Signed in"
                    />

                  </div>


                  <ChevronDown
                    size={17}
                    className={`text-slate-500
                    transition-transform duration-200
                    ${
                      dropdownOpen
                        ? "rotate-180"
                        : ""
                    }`}
                  />

                </button>


                {/* Profile dropdown */}

                <AnimatePresence>

                  {dropdownOpen && (

                    <Motion.div
                      initial={{
                        opacity: 0,
                        y: -8,
                        scale: 0.97,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        y: -8,
                        scale: 0.97,
                      }}
                      transition={{
                        duration: 0.18,
                      }}
                      className="workspace-dropdown"
                    >


                      {/* Dropdown user info */}

                      <div
                        className="workspace-dropdown-header"
                      >

                        <div className="workspace-avatar">

                          {initials}

                        </div>

                        <div className="min-w-0">

                          <p
                            className="workspace-dropdown-name"
                          >

                            {fullName}

                          </p>

                          <p
                            className="workspace-dropdown-email"
                          >

                            {user?.email}

                          </p>

                        </div>

                      </div>


                      {/* Dropdown actions */}

                      <div
                        className="workspace-dropdown-items"
                      >

                        <button
                          className="workspace-dropdown-item"
                          onClick={openProfile}
                        >

                          <UserRound size={18} />

                          My Profile

                          <ChevronRight
                            size={15}
                            className="ml-auto"
                          />

                        </button>


                        <button
                          className="workspace-dropdown-item"
                          onClick={() => {

                            setDropdownOpen(false);

                            navigate("/dashboard");

                          }}
                        >

                          <LayoutDashboard size={18} />

                          Dashboard

                        </button>


                        <button
                          className="workspace-dropdown-item"
                          onClick={() => {

                            setDropdownOpen(false);

                            navigate("/resumes");

                          }}
                        >

                          <FileText size={18} />

                          My Resumes

                        </button>


                        <button
                          className="workspace-dropdown-item"
                          onClick={() => {

                            setDropdownOpen(false);

                            navigate("/assistant");

                          }}
                        >

                          <Sparkles size={18} />

                          AI Assistant

                        </button>


                        <div
                          className="workspace-dropdown-divider"
                        />


                        <button
                          className="workspace-dropdown-item
                          workspace-dropdown-logout"
                          onClick={openLogout}
                        >

                          <LogOut size={18} />

                          Logout

                        </button>

                      </div>

                    </Motion.div>

                  )}

                </AnimatePresence>

              </div>

            </div>

          </div>

        </header>


        {/* Dynamic page content */}

        <main className="workspace-main">

          <Outlet context={{ user }} />

        </main>

      </div>


      {/* Profile and logout popup */}

      <dialog
        ref={dialogRef}
        className="workspace-dialog"
        aria-labelledby="workspace-dialog-title"
        onCancel={(event) => {

          event.preventDefault();

          closeDialog();

        }}
        onClick={(event) => {

          if (event.target === event.currentTarget) {
            closeDialog();
          }

        }}
      >


        {/* Profile information */}

        {profileOpen && (

          <Motion.div
            initial={{
              opacity: 0,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: 0.2,
            }}
          >

            <div className="workspace-modal-banner">

              <button
                className="workspace-modal-close"
                onClick={closeDialog}
                aria-label="Close profile"
              >

                <X size={19} />

              </button>


              <div className="workspace-modal-avatar">

                {initials}

              </div>


              <h2
                id="workspace-dialog-title"
                className="text-xl font-bold break-words"
              >

                {fullName}

              </h2>

              <p className="text-sm text-violet-200 mt-1">

                CareerLens AI Profile

              </p>

            </div>


            <div className="workspace-modal-body">


              {/* Full name */}

              <div className="workspace-profile-detail">

                <div className="workspace-detail-icon">

                  <UserRound size={20} />

                </div>

                <div className="min-w-0">

                  <p className="workspace-detail-label">

                    Full name

                  </p>

                  <p className="workspace-detail-value">

                    {fullName}

                  </p>

                </div>

              </div>


              {/* Email */}

              <div className="workspace-profile-detail">

                <div className="workspace-detail-icon">

                  <Mail size={20} />

                </div>

                <div className="min-w-0">

                  <p className="workspace-detail-label">

                    Email address

                  </p>

                  <p className="workspace-detail-value">

                    {user?.email}

                  </p>

                </div>

              </div>


              {/* Session status */}

              <div className="workspace-profile-detail">

                <div
                  className="workspace-detail-icon"
                  style={{
                    background: "#d1fae5",
                    color: "#059669",
                  }}
                >

                  <ShieldCheck size={20} />

                </div>

                <div>

                  <p className="workspace-detail-label">

                    Session status

                  </p>

                  <p className="text-sm font-semibold
                    text-emerald-700">

                    Signed in

                  </p>

                </div>

              </div>


              <button
                className="workspace-modal-button"
                onClick={closeDialog}
              >

                Close profile

              </button>

            </div>

          </Motion.div>

        )}


        {/* Logout confirmation */}

        {logoutOpen && (

          <Motion.div
            initial={{
              opacity: 0,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            className="p-8 text-center"
          >

            <div className="w-16 h-16 mx-auto
              flex items-center justify-center
              bg-red-50 rounded-2xl">

              <LogOut
                size={30}
                className="text-red-500"
              />

            </div>


            <h2
              id="workspace-dialog-title"
              className="mt-5 text-xl
              font-bold text-slate-900"
            >

              Ready to log out?

            </h2>


            <p className="mt-3 text-sm
              leading-relaxed text-slate-500">

              You will need to sign in again to
              access your CareerLens AI workspace.

            </p>


            <div className="flex gap-3 mt-7">

              <button
                disabled={loggingOut}
                onClick={closeDialog}
                className="flex-1 py-3 rounded-xl
                bg-slate-100 text-slate-700
                font-semibold hover:bg-slate-200
                cursor-pointer transition-all"
              >

                Cancel

              </button>


              <button
                disabled={loggingOut}
                onClick={confirmLogout}
                className="flex-1 flex items-center
                justify-center gap-2 py-3
                rounded-xl bg-red-600
                text-white font-semibold
                hover:bg-red-700 cursor-pointer
                disabled:opacity-60 transition-all"
              >

                {loggingOut ? (

                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />

                ) : (

                  <LogOut size={18} />

                )}

                {loggingOut
                  ? "Logging out..."
                  : "Logout"}

              </button>

            </div>

          </Motion.div>

        )}

      </dialog>

    </div>
  );
}

export default DashboardLayout;