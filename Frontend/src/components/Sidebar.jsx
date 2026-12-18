

import {
  BrainCircuit,
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  Bot,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  X,
  ChevronRight,
  Sparkles,
  PanelLeft,
} from "lucide-react";

import { NavLink } from "react-router-dom";


function Sidebar({ onLogout, isOpen, onClose }) {

  const workspaceItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/dashboard",
    },
    {
      name: "My Resumes",
      icon: FileText,
      path: "/resumes",
    },
    {
      name: "Job Analysis",
      icon: BriefcaseBusiness,
      path: "/jobs",
    },
  ];

  const careerItems = [
    {
      name: "AI Assistant",
      icon: Bot,
      path: "/assistant",
    },
    {
      name: "Skill Gap Analysis",
      icon: ChartNoAxesCombined,
      path: "/skill-gap",
    },
  ];


  // Reusable navigation items

  const renderMenuItem = (item) => {

    const Icon = item.icon;

    if (item.upcoming) {

      return (

        <div
          key={item.name}
          title="Coming soon"
          className="sidebar-upcoming"
        >

          <Icon size={19} />

          <span className="flex-1">
            {item.name}
          </span>

          <span className="sidebar-soon">
            Soon
          </span>

        </div>

      );
    }

    return (

      <NavLink
        key={item.name}
        to={item.path}
        onClick={onClose}
        className={({ isActive }) =>
          `sidebar-link ${
            isActive ? "sidebar-active" : ""
          }`
        }
      >

        {({ isActive }) => (

          <>

            <Icon
              size={20}
              strokeWidth={isActive ? 2.3 : 1.8}
            />

            <span className="flex-1">
              {item.name}
            </span>

            {isActive && (

              <ChevronRight
                size={17}
                strokeWidth={2.5}
              />

            )}

          </>

        )}

      </NavLink>

    );
  };


  return (

    <>

      {/* Sidebar styling */}

      <style>{`

        .career-sidebar {
          background: linear-gradient(
            180deg,
            #17152f 0%,
            #191735 42%,
            #11152b 100%
          );

          border-right: 1px solid #ffffff12;

          color: white;

          box-shadow: 5px 0 25px
            rgba(15, 23, 42, 0.08);
        }


        /* Logo */

        .sidebar-logo {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 25px 20px;
          border-bottom: 1px solid #ffffff12;
        }

        .sidebar-logo-icon {
          display: flex;
          align-items: center;
          justify-content: center;

          width: 44px;
          height: 44px;

          border-radius: 14px;

          background: linear-gradient(
            135deg,
            #a855f7,
            #7c3aed,
            #4f46e5
          );

          box-shadow:
            0 6px 20px rgba(124, 58, 237, 0.35);

          border: 1px solid #ffffff30;
        }

        .sidebar-brand {
          font-size: 20px;
          font-weight: 750;
          letter-spacing: -0.6px;
          color: #ffffff;
          white-space: nowrap;
        }

        .sidebar-brand span {
          color: #c4a7ff;
        }

        .sidebar-subtitle {
          color: #aaa9c8;
          font-size: 10px;
          margin-top: 2px;
          letter-spacing: 0.4px;
        }


        /* Navigation */

        .sidebar-navigation {
          flex: 1;
          overflow-y: auto;
          padding: 18px 14px;
          scrollbar-width: thin;
          scrollbar-color: #514775 transparent;
        }

        .sidebar-section-title {
          display: flex;
          align-items: center;
          gap: 8px;

          color: #aaa9c8;
          font-size: 10px;
          font-weight: 700;

          letter-spacing: 1.6px;
          text-transform: uppercase;

          margin: 9px 12px 14px;
        }

        .sidebar-link {
          position: relative;

          display: flex;
          align-items: center;
          gap: 13px;

          min-height: 48px;

          padding: 12px 14px;

          margin-bottom: 6px;

          border-radius: 12px;
          border: 1px solid transparent;

          color: #d4d5e8;

          font-size: 14px;
          font-weight: 500;

          transition: all 0.22s ease;
          text-decoration: none;
        }

        .sidebar-link svg {
          flex-shrink: 0;
          color: #b9b8d7;
          transition: all 0.22s ease;
        }

        .sidebar-link:hover {
          background: #ffffff10;
          border-color: #ffffff12;
          color: white;
        }

        .sidebar-link:hover svg {
          color: #c4a7ff;
          transform: scale(1.08);
        }


        /* Active menu */

        .sidebar-link.sidebar-active {
          background: linear-gradient(
            110deg,
            #7c3aed,
            #6242dc,
            #4f46e5
          );

          color: white;

          border-color: #ffffff20;

          font-weight: 600;

          box-shadow:
            0 5px 16px rgba(109, 40, 217, 0.28);
        }

        .sidebar-active svg {
          color: white;
        }

        .sidebar-active:hover svg {
          color: white;
        }

        .sidebar-active::before {
          content: "";

          position: absolute;

          left: -14px;
          top: 50%;

          transform: translateY(-50%);

          width: 4px;
          height: 26px;

          border-radius: 0 6px 6px 0;

          background: #c4a7ff;
        }


        /* Divider */

        .sidebar-divider {
          height: 1px;

          background: linear-gradient(
            90deg,
            transparent,
            #ffffff25,
            transparent
          );

          margin: 20px 4px;
        }


        /* Upcoming features */

        .sidebar-upcoming {
          display: flex;
          align-items: center;
          gap: 12px;

          min-height: 46px;

          padding: 12px 14px;

          margin-bottom: 5px;

          color: #a6a7c2;

          font-size: 13px;
          font-weight: 500;

          border-radius: 12px;

          cursor: not-allowed;
        }

        .sidebar-upcoming svg {
          color: #9697b6;
          flex-shrink: 0;
        }

        .sidebar-soon {
          background: #ffffff0d;

          border: 1px solid #ffffff20;

          padding: 3px 7px;

          color: #d4caff;

          font-size: 10px;

          font-weight: 600;

          border-radius: 6px;
        }


        /* AI feature card */

        .sidebar-ai-card {
          position: relative;

          overflow: hidden;

          margin-top: 24px;

          padding: 16px;

          border-radius: 16px;

          background: linear-gradient(
            135deg,
            #39286a,
            #2c2557
          );

          border: 1px solid #64539a;
        }

        .sidebar-ai-card::before {
          content: "";

          position: absolute;

          width: 100px;
          height: 100px;

          border-radius: 50%;

          top: -50px;
          right: -30px;

          background: #a78bfa20;
        }

        .sidebar-ai-title {
          display: flex;
          align-items: center;
          gap: 8px;

          position: relative;

          color: #ffffff;

          font-size: 13px;
          font-weight: 600;
        }

        .sidebar-ai-title svg {
          color: #d8b4fe;
        }

        .sidebar-ai-description {
          position: relative;

          font-size: 12px;

          color: #d2c8f5;

          line-height: 1.6;

          margin-top: 8px;
        }

        .sidebar-ai-button {
          display: flex;
          align-items: center;
          justify-content: space-between;

          margin-top: 13px;

          border-radius: 9px;

          background: #ffffff18;

          border: 1px solid #ffffff30;

          padding: 9px 11px;

          font-size: 12px;
          font-weight: 600;

          color: white;

          transition: all 0.2s ease;
        }

        .sidebar-ai-button:hover {
          background: #7c3aed;
          border-color: #a78bfa;
        }


        /* Bottom section */

        .sidebar-footer {
          padding: 14px;

          background: #0e112440;

          border-top: 1px solid #ffffff15;
        }

        .sidebar-settings {
          display: flex;
          align-items: center;
          gap: 12px;

          padding: 12px 14px;

          color: #a6a7c2;

          font-size: 14px;

          border-radius: 11px;

          cursor: not-allowed;
        }

        .sidebar-logout {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;

          width: 100%;

          margin-top: 8px;

          padding: 12px 14px;

          background: #ef44441a;

          border: 1px solid #f8717140;

          color: #ffabab;

          border-radius: 12px;

          font-size: 14px;
          font-weight: 600;

          cursor: pointer;

          transition: all 0.22s ease;
        }

        .sidebar-logout:hover {
          background: #dc2626;
          border-color: #dc2626;
          color: white;

          box-shadow:
            0 4px 14px rgba(220, 38, 38, 0.22);
        }

        .career-sidebar a:focus-visible,
        .career-sidebar button:focus-visible {
          outline: 3px solid #c4b5fd;
          outline-offset: 2px;
        }


        /* Small laptop screens */

        @media (max-height: 800px) {

          .sidebar-logo {
            padding: 18px 20px;
          }

          .sidebar-navigation {
            padding: 12px 14px;
          }

          .sidebar-link {
            min-height: 43px;
            padding: 10px 14px;
            margin-bottom: 4px;
          }

          .sidebar-upcoming {
            min-height: 41px;
            padding: 9px 14px;
          }

          .sidebar-divider {
            margin: 15px 4px;
          }

          .sidebar-footer {
            padding: 10px 14px;
          }

        }

        @media (prefers-reduced-motion: reduce) {

          .career-sidebar *,
          .career-sidebar {
            transition: none !important;
          }

        }

      `}</style>


      {/* Mobile background overlay */}

      {isOpen && (

        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/50
          backdrop-blur-sm z-40 lg:hidden"
        />

      )}


      {/* Main sidebar */}

      <aside
        className={`career-sidebar
        fixed top-0 left-0
        h-dvh w-64
        flex flex-col
        z-50
        transition-transform duration-300
        lg:translate-x-0
        ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >


        {/* Brand section */}

        <div className="sidebar-logo">

          <NavLink
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >

            <div className="sidebar-logo-icon">

              <BrainCircuit
                size={25}
                color="white"
                strokeWidth={2}
              />

            </div>

            <div>

              <h1 className="sidebar-brand">

                CareerLens
                <span> AI</span>

              </h1>

              <p className="sidebar-subtitle">
                Career Intelligence
              </p>

            </div>

          </NavLink>


          {/* Mobile close button */}

          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden rounded-lg
            bg-white/10 p-1.5 text-white
            hover:bg-white/20 cursor-pointer"
          >

            <X size={18} />

          </button>

        </div>


        {/* Navigation section */}

        <nav className="sidebar-navigation">


          {/* Workspace */}

          <div className="sidebar-section-title">

            <PanelLeft size={13} />

            Workspace

          </div>

          <div>

            {workspaceItems.map(renderMenuItem)}

          </div>


          {/* Divider */}

          <div className="sidebar-divider" />


          {/* Career tools */}

          <div className="sidebar-section-title">

            <Sparkles size={13} />

            Career Tools

          </div>

          <div>

            {careerItems.map(renderMenuItem)}

          </div>


          {/* AI feature card */}

          <div className="sidebar-ai-card">

            <div className="sidebar-ai-title">

              <Sparkles size={18} />

              AI Career Coach

            </div>

            <p className="sidebar-ai-description">

              Get personalized career guidance
              based on your resume and target roles.

            </p>

            <NavLink
              to="/assistant"
              onClick={onClose}
              className="sidebar-ai-button"
            >

              Ask CareerLens AI

              <ChevronRight size={16} />

            </NavLink>

          </div>

        </nav>


        {/* Settings and Logout */}

        <div className="sidebar-footer">

          <div
            className="sidebar-settings"
            title="Settings coming soon"
          >

            <Settings size={19} />

            <span className="flex-1">
              Settings
            </span>

            <span className="sidebar-soon">
              Soon
            </span>

          </div>


          <button
            onClick={onLogout}
            className="sidebar-logout"
          >

            <LogOut size={19} />

            Logout

          </button>

        </div>

      </aside>

    </>
  );
}

export default Sidebar;