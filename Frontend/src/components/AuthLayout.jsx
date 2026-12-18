import {
  motion as Motion,
  useReducedMotion,
} from "framer-motion";

import {
  Sparkles,
  FileText,
  CheckCircle2,
  BrainCircuit,
  Target,
  Bot,
  ChartNoAxesCombined,
  ArrowUpRight,
  TrendingUp,
  BriefcaseBusiness,
} from "lucide-react";


function AuthLayout({ children }) {

  const reduceMotion = useReducedMotion();


  // Sample analysis preview

  const sampleScore = 92;

  const radius = 34;

  const circumference = 2 * Math.PI * radius;


  // Sample skills

  const skills = [

    "Python",
    "Django",
    "REST API",
    "MySQL",

  ];


  // Platform features

  const features = [

    {
      icon: Target,
      title: "Job Matching",
    },

    {
      icon: ChartNoAxesCombined,
      title: "Skill Analysis",
    },

    {
      icon: Bot,
      title: "AI Assistant",
    },

  ];


  return (

    <main className="career-auth-layout">


      {/* Premium authentication styling */}

      <style>{`

        .career-auth-layout {
          min-height: 100dvh;

          display: grid;

          grid-template-columns:
            minmax(0, 1.05fr)
            minmax(0, 1fr);

          background: #eef1f8;

          color: #172033;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;
        }

        .career-auth-layout svg {
          flex-shrink: 0;
        }


        /* Left branding panel */

        .auth-brand-panel {
          position: relative;

          isolation: isolate;

          overflow: hidden;

          display: flex;

          flex-direction: column;

          justify-content: space-between;

          gap: 32px;

          padding: clamp(35px, 4vw, 75px);

          background: linear-gradient(
            145deg,
            #101329 0%,
            #1d1744 30%,
            #382078 62%,
            #5b21b6 100%
          );

          color: white;
        }


        /* Decorative background */

        .auth-background-glow-one {
          position: absolute;

          top: -150px;

          right: -170px;

          width: 480px;

          height: 480px;

          border-radius: 50%;

          background: rgba(139,92,246,0.28);

          filter: blur(100px);

          pointer-events: none;

          z-index: -1;
        }

        .auth-background-glow-two {
          position: absolute;

          bottom: -160px;

          left: -180px;

          width: 470px;

          height: 470px;

          border-radius: 50%;

          background: rgba(99,102,241,0.25);

          filter: blur(110px);

          pointer-events: none;

          z-index: -1;
        }

        .auth-wave-background {
          position: absolute;

          width: 90%;

          height: 60%;

          right: -12%;

          bottom: -2%;

          opacity: 0.38;

          pointer-events: none;

          z-index: -1;
        }

        .auth-grid-background {
          position: absolute;

          inset: 0;

          background-image:
            linear-gradient(
              rgba(255,255,255,0.035) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(255,255,255,0.035) 1px,
              transparent 1px
            );

          background-size: 48px 48px;

          mask-image: linear-gradient(
            to bottom,
            black,
            transparent 90%
          );

          pointer-events: none;

          z-index: -1;
        }


        /* Brand logo */

        .auth-brand {
          display: flex;

          align-items: center;

          gap: 14px;

          position: relative;

          z-index: 2;
        }

        .auth-brand-icon {
          display: flex;

          align-items: center;

          justify-content: center;

          width: 54px;

          height: 54px;

          flex-shrink: 0;

          border-radius: 17px;

          background: linear-gradient(
            135deg,
            #a855f7,
            #7c3aed,
            #4f46e5
          );

          border: 1px solid #ffffff35;

          color: white;

          box-shadow:
            0 8px 25px rgba(124,58,237,0.42);
        }

        .auth-brand-title {
          color: white;

          font-size: 26px;

          font-weight: 750;

          line-height: 1.2;

          letter-spacing: -0.9px;
        }

        .auth-brand-title span {
          color: #c4b5fd;
        }

        .auth-brand-subtitle {
          color: #c5bddf;

          font-size: 11px;

          font-weight: 500;

          letter-spacing: 1.4px;

          text-transform: uppercase;

          margin-top: 5px;
        }


        /* Main branding content */

        .auth-brand-content {
          position: relative;

          z-index: 2;

          width: 100%;

          max-width: 590px;

          margin: auto 0;
        }

        .auth-intelligence-badge {
          display: inline-flex;

          align-items: center;

          gap: 9px;

          padding: 9px 15px;

          background: #ffffff10;

          border: 1px solid #ffffff25;

          border-radius: 30px;

          color: #e9e1ff;

          font-size: 13px;

          font-weight: 500;

          backdrop-filter: blur(12px);
        }

        .auth-intelligence-badge svg {
          color: #d8b4fe;
        }

        .auth-main-title {
          margin-top: 25px;

          font-size: clamp(38px, 3.5vw, 62px);

          line-height: 1.15;

          letter-spacing: -1.8px;

          font-weight: 750;

          color: white;
        }

        .auth-highlight {
          background: linear-gradient(
            100deg,
            #c4b5fd,
            #e9d5ff,
            #a5f3fc
          );

          background-clip: text;

          -webkit-background-clip: text;

          color: transparent;
        }

        .auth-main-description {
          margin-top: 19px;

          font-size: 17px;

          color: #d4cdee;

          max-width: 520px;

          line-height: 1.75;
        }


        /* Feature highlights */

        .auth-features {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 17px;

          margin-top: 25px;
        }

        .auth-feature {
          display: flex;

          align-items: center;

          gap: 7px;

          color: #e9e4ff;

          font-size: 13px;

          font-weight: 500;
        }

        .auth-feature svg {
          color: #c4b5fd;
        }


        /* Sample analysis card */

        .auth-preview-card {
          position: relative;

          overflow: hidden;

          margin-top: 33px;

          padding: 24px;

          border-radius: 23px;

          background: linear-gradient(
            135deg,
            #ffffff16,
            #ffffff0a
          );

          border: 1px solid #ffffff30;

          backdrop-filter: blur(22px);

          box-shadow:
            0 20px 45px rgba(9,9,30,0.20);
        }

        .auth-preview-card::before {
          content: "";

          position: absolute;

          width: 180px;

          height: 180px;

          border-radius: 50%;

          background: #a78bfa12;

          top: -95px;

          right: -60px;

          pointer-events: none;
        }

        .auth-preview-header {
          position: relative;

          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 15px;
        }

        .auth-preview-document {
          display: flex;

          align-items: center;

          gap: 14px;

          min-width: 0;
        }

        .auth-preview-document-icon {
          width: 50px;

          height: 50px;

          flex-shrink: 0;

          display: flex;

          justify-content: center;

          align-items: center;

          background: #ffffff18;

          border: 1px solid #ffffff25;

          border-radius: 14px;

          color: white;
        }

        .auth-preview-job-title {
          font-size: 17px;

          font-weight: 650;

          color: white;

          line-height: 1.4;
        }

        .auth-preview-label {
          margin-top: 4px;

          font-size: 12px;

          color: #d5ceef;
        }


        /* Circular score */

        .auth-preview-circle {
          position: relative;

          display: flex;

          align-items: center;

          justify-content: center;

          width: 85px;

          height: 85px;

          flex-shrink: 0;
        }

        .auth-preview-circle svg {
          width: 100%;

          height: 100%;

          transform: rotate(-90deg);
        }

        .auth-preview-score {
          position: absolute;

          color: #6ee7b7;

          font-size: 20px;

          font-weight: 750;

          letter-spacing: -0.6px;
        }


        /* Progress indicator */

        .auth-preview-progress-header {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 12px;

          margin-top: 19px;

          font-size: 12px;

          color: #e5defa;

          font-weight: 500;
        }

        .auth-preview-progress-track {
          width: 100%;

          height: 8px;

          background: #ffffff20;

          border-radius: 30px;

          margin-top: 10px;

          overflow: hidden;
        }

        .auth-preview-progress-fill {
          height: 100%;

          background: linear-gradient(
            90deg,
            #10b981,
            #34d399,
            #5eead4
          );

          border-radius: 30px;
        }


        /* Matched skill badges */

        .auth-preview-skills {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 9px;

          margin-top: 19px;
        }

        .auth-preview-skill {
          display: inline-flex;

          align-items: center;

          gap: 6px;

          padding: 7px 12px;

          background: #10b98118;

          border: 1px solid #6ee7b735;

          border-radius: 30px;

          color: #a7f3d0;

          font-size: 12px;

          font-weight: 500;
        }

        .auth-preview-footer {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 10px;

          margin-top: 20px;

          padding-top: 17px;

          border-top: 1px solid #ffffff20;

          color: #e6e0ff;

          font-size: 13px;
        }


        /* Branding footer */

        .auth-brand-footer {
          display: flex;

          align-items: center;

          justify-content: space-between;

          flex-wrap: wrap;

          gap: 15px;

          color: #c5bddf;

          font-size: 12px;
        }

        .auth-footer-tag {
          display: flex;

          align-items: center;

          gap: 7px;

          color: #d4cdee;
        }


        /* Right authentication section */

        .auth-form-panel {
          position: relative;

          isolation: isolate;

          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          min-width: 0;

          padding: 38px;

          background: linear-gradient(
            140deg,
            #f8f9ff,
            #eef1f8,
            #f5f3ff
          );
        }

        .auth-form-panel::before {
          content: "";

          position: absolute;

          inset: 0;

          background-image: radial-gradient(
            #8b5cf619 1px,
            transparent 1px
          );

          background-size: 24px 24px;

          pointer-events: none;

          z-index: -1;
        }

        .auth-form-wrapper {
          width: 100%;

          max-width: 490px;

          position: relative;

          z-index: 2;
        }

        .auth-form-card {
          position: relative;

          overflow: hidden;

          width: 100%;

          background: white;

          border: 1px solid #dfe3ee;

          border-radius: 26px;

          padding: 38px;

          box-shadow:
            0 20px 60px rgba(42,32,99,0.09),
            0 4px 12px rgba(42,32,99,0.04);
        }

        .auth-form-card::before {
          content: "";

          position: absolute;

          top: 0;

          left: 0;

          width: 100%;

          height: 4px;

          background: linear-gradient(
            90deg,
            #7c3aed,
            #6366f1,
            #06b6d4
          );
        }

        .auth-form-card button {
          cursor: pointer;
        }

        .auth-form-card button:disabled {
          cursor: not-allowed;
        }


        /* Mobile logo */

        .auth-mobile-brand {
          display: none;

          align-items: center;

          justify-content: center;

          gap: 12px;

          margin-bottom: 25px;
        }

        .auth-mobile-brand-title {
          color: #172033;

          font-size: 25px;

          font-weight: 750;

          letter-spacing: -0.8px;
        }

        .auth-mobile-brand-title span {
          color: #7c3aed;
        }


        /* Form footer */

        .auth-form-footer {
          display: flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          margin-top: 22px;

          color: #64748b;

          text-align: center;

          font-size: 12px;
        }


        /* Small laptop screens */

        @media (max-height: 850px)
          and (min-width: 1024px) {

          .auth-brand-panel {
            padding: 32px 45px;

            gap: 23px;
          }

          .auth-main-title {
            font-size: 42px;

            margin-top: 18px;
          }

          .auth-main-description {
            font-size: 15px;

            margin-top: 14px;
          }

          .auth-features {
            margin-top: 18px;
          }

          .auth-preview-card {
            padding: 19px;

            margin-top: 23px;
          }

          .auth-preview-circle {
            width: 72px;

            height: 72px;
          }

          .auth-preview-progress-header {
            margin-top: 13px;
          }

          .auth-preview-skills {
            margin-top: 15px;
          }

          .auth-preview-footer {
            margin-top: 15px;

            padding-top: 13px;
          }

          .auth-form-panel {
            padding: 25px 35px;
          }

          .auth-form-card {
            padding: 30px;
          }

        }


        /* Tablet layout */

        @media (max-width: 1023px) {

          .career-auth-layout {
            grid-template-columns: 1fr;
          }

          .auth-brand-panel {
            display: none;
          }

          .auth-mobile-brand {
            display: flex;
          }

          .auth-form-panel {
            min-height: 100dvh;

            padding: 35px 25px;
          }

          .auth-form-wrapper {
            max-width: 500px;
          }

        }


        /* Mobile layout */

        @media (max-width: 550px) {

          .auth-form-panel {
            padding: 24px 16px;
          }

          .auth-form-card {
            padding: 25px 21px;

            border-radius: 21px;
          }

          .auth-mobile-brand {
            margin-bottom: 22px;
          }

          .auth-brand-icon {
            width: 46px;

            height: 46px;

            border-radius: 14px;
          }

          .auth-mobile-brand-title {
            font-size: 23px;
          }

          .auth-form-footer {
            font-size: 11px;

            margin-top: 18px;
          }

        }

      `}</style>


      {/* Left branding section */}

      <section className="auth-brand-panel">


        {/* Background decorative elements */}

        <div className="auth-background-glow-one" />

        <div className="auth-background-glow-two" />

        <div className="auth-grid-background" />


        {/* Decorative wave illustration */}

        <svg
          className="auth-wave-background"
          viewBox="0 0 600 400"
          preserveAspectRatio="none"
          aria-hidden="true"
        >

          {Array.from(
            { length: 42 },
            (_, index) => (

              <path
                key={index}
                d={`
                  M-20 ${340 + index * 2}
                  C160 ${460 - index * 6}
                  260 ${-140 + index * 10}
                  390 ${160 + index * 3}
                  S570 ${260 - index * 7}
                  680 ${20 + index * 2}
                `}
                stroke={
                  index % 4
                    ? "#c4b5fd"
                    : "#67e8f9"
                }
                strokeWidth="1"
                strokeOpacity="0.55"
                fill="none"
              />

            )
          )}

        </svg>


        {/* Brand logo */}

        <Motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: -15 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
          }}
          className="auth-brand"
        >

          <div className="auth-brand-icon">

            <BrainCircuit
              size={31}
              strokeWidth={2}
            />

          </div>

          <div>

            <h1 className="auth-brand-title">

              CareerLens

              <span> AI</span>

            </h1>

            <p className="auth-brand-subtitle">

              Career Intelligence

            </p>

          </div>

        </Motion.div>


        {/* Main branding content */}

        <Motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 20 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.7,
            delay: reduceMotion ? 0 : 0.1,
          }}
          className="auth-brand-content"
        >


          {/* AI badge */}

          <div className="auth-intelligence-badge">

            <Sparkles size={17} />

            AI-Powered Career Intelligence

          </div>


          {/* Main heading */}

          <h2 className="auth-main-title">

            Your next career

            <br />

            move starts{" "}

            <span className="auth-highlight">

              here.

            </span>

          </h2>


          {/* Description */}

          <p className="auth-main-description">

            Discover your strengths, compare job
            opportunities and build the skills you
            need for your next career move.

          </p>


          {/* Feature highlights */}

          <div className="auth-features">

            {features.map((feature) => {

              const Icon = feature.icon;

              return (

                <div
                  key={feature.title}
                  className="auth-feature"
                >

                  <Icon size={17} />

                  {feature.title}

                </div>

              );

            })}

          </div>


          {/* Sample analysis preview */}

          <Motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 20,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.6,
              delay: reduceMotion ? 0 : 0.3,
            }}
            className="auth-preview-card"
          >


            {/* Preview header */}

            <div className="auth-preview-header">

              <div className="auth-preview-document">

                <div className="auth-preview-document-icon">

                  <FileText size={25} />

                </div>

                <div>

                  <h3 className="auth-preview-job-title">

                    Python Developer

                  </h3>

                  <p className="auth-preview-label">

                    Sample resume analysis

                  </p>

                </div>

              </div>


              {/* Circular score */}

              <div
                className="auth-preview-circle"
                role="img"
                aria-label="Sample match score 92 percent"
              >

                <svg viewBox="0 0 80 80">

                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    stroke="#ffffff25"
                    strokeWidth="6"
                    fill="none"
                  />


                  <Motion.circle
                    cx="40"
                    cy="40"
                    r={radius}
                    stroke="#6ee7b7"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={circumference}
                    initial={{
                      strokeDashoffset:
                        reduceMotion
                          ? circumference *
                            (1 - sampleScore / 100)
                          : circumference,
                    }}
                    animate={{
                      strokeDashoffset:
                        circumference *
                        (1 - sampleScore / 100),
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 1.5,
                      delay: reduceMotion ? 0 : 0.4,
                      ease: "easeOut",
                    }}
                  />

                </svg>


                <span className="auth-preview-score">

                  {sampleScore}%

                </span>

              </div>

            </div>


            {/* Progress bar */}

            <div className="auth-preview-progress-header">

              <span>Skill coverage</span>

              <span className="text-emerald-300">

                Strong match

              </span>

            </div>


            <div className="auth-preview-progress-track">

              <Motion.div
                initial={{
                  width: reduceMotion
                    ? `${sampleScore}%`
                    : "0%",
                }}
                animate={{
                  width: `${sampleScore}%`,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 1.5,
                  delay: reduceMotion ? 0 : 0.4,
                  ease: "easeOut",
                }}
                className="auth-preview-progress-fill"
              />

            </div>


            {/* Sample matched skills */}

            <div className="auth-preview-skills">

              {skills.map((skill, index) => (

                <Motion.span
                  key={skill}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 8,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    duration: 0.3,
                    delay: reduceMotion
                      ? 0
                      : 0.6 + index * 0.1,
                  }}
                  className="auth-preview-skill"
                >

                  <CheckCircle2 size={14} />

                  {skill}

                </Motion.span>

              ))}

            </div>


            {/* Preview footer */}

            <div className="auth-preview-footer">

              <div className="flex items-center gap-2">

                <TrendingUp
                  size={18}
                  color="#a7f3d0"
                />

                <span>

                  Discover skills that could improve
                  your match.

                </span>

              </div>

              <ArrowUpRight
                size={17}
                color="#c4b5fd"
              />

            </div>

          </Motion.div>

        </Motion.div>


        {/* Left footer */}

        <footer className="auth-brand-footer">

          <span>

            © {new Date().getFullYear()} CareerLens AI

          </span>

          <div className="auth-footer-tag">

            <Sparkles size={15} />

            Powered by Gemini

          </div>

        </footer>

      </section>


      {/* Right authentication section */}

      <section className="auth-form-panel">


        <Motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 18,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
          }}
          className="auth-form-wrapper"
        >


          {/* Mobile logo */}

          <div className="auth-mobile-brand">

            <div className="auth-brand-icon">

              <BrainCircuit size={27} />

            </div>

            <h1 className="auth-mobile-brand-title">

              CareerLens

              <span> AI</span>

            </h1>

          </div>


          {/* Login and registration card */}

          <div className="auth-form-card">

            {children}

          </div>


          {/* Bottom branding */}

          <div className="auth-form-footer">

            <BriefcaseBusiness size={15} />

            Your personal career intelligence workspace

          </div>

        </Motion.div>

      </section>

    </main>

  );

}

export default AuthLayout;