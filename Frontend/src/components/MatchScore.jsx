import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { useReducedMotion } from "framer-motion";


function MatchScore({ score }) {

  const uniqueId = useId().replace(/:/g, "");

  const gradientId = `score-gradient-${uniqueId}`;

  const glowId = `score-glow-${uniqueId}`;

  const animationRef = useRef(null);

  const currentValueRef = useRef(0);

  const reducedMotion = useReducedMotion();


  // Validate score

  const numericScore = Number(score);

  const hasScore =
    score !== null &&
    score !== undefined &&
    String(score).trim() !== "" &&
    Number.isFinite(numericScore);


  const percentage = hasScore
    ? Math.min(100, Math.max(0, numericScore))
    : 0;


  // Animated score

  const [animatedScore, setAnimatedScore] =
    useState(0);


  // SVG circle configuration

  const radius = 60;

  const center = 80;

  const circumference =
    2 * Math.PI * radius;


  // Dynamic score colors

  const getScoreDetails = () => {

    if (!hasScore) {

      return {

        startColor: "#94a3b8",

        endColor: "#64748b",

        textColor: "#475569",

        background: "#f1f5f9",

        trackColor: "#e2e8f0",

        glowColor: "#94a3b8",

        label: "Score unavailable",

      };

    }


    // Strong match

    if (percentage >= 75) {

      return {

        startColor: "#059669",

        endColor: "#34d399",

        textColor: "#047857",

        background: "#ecfdf5",

        trackColor: "#d1fae5",

        glowColor: "#10b981",

        label: "Strong Match",

      };

    }


    // Moderate match

    if (percentage >= 50) {

      return {

        startColor: "#d97706",

        endColor: "#fbbf24",

        textColor: "#b45309",

        background: "#fffbeb",

        trackColor: "#fef3c7",

        glowColor: "#f59e0b",

        label: "Moderate Match",

      };

    }


    // Needs improvement

    return {

      startColor: "#dc2626",

      endColor: "#fb7185",

      textColor: "#b91c1c",

      background: "#fff1f2",

      trackColor: "#fee2e2",

      glowColor: "#ef4444",

      label: "Needs Improvement",

    };

  };


  const details = getScoreDetails();


  // Animate score percentage

  useEffect(() => {

    if (animationRef.current !== null) {

      cancelAnimationFrame(
        animationRef.current
      );

    }


    // Accessibility support


    if (reducedMotion || !hasScore) {

    currentValueRef.current = percentage;

    animationRef.current = requestAnimationFrame(() => {
        setAnimatedScore(percentage);
    });

    return () => {
        cancelAnimationFrame(animationRef.current);
    };
    }


    const startValue = currentValueRef.current;

    const endValue = percentage;

    const duration = 1300;

    let startTime = null;


    const animateScore = (timestamp) => {

      if (startTime === null) {

        startTime = timestamp;

      }

      const elapsed = timestamp - startTime;

      const progress = Math.min(
        elapsed / duration,
        1
      );


      // Smooth ease-out animation

      const easedProgress =
        1 - Math.pow(1 - progress, 3);


      const currentValue =
        startValue +
        (endValue - startValue) * easedProgress;


      currentValueRef.current = currentValue;

      setAnimatedScore(currentValue);


      if (progress < 1) {

        animationRef.current =
          requestAnimationFrame(animateScore);

      } else {

        currentValueRef.current = endValue;

        setAnimatedScore(endValue);

        animationRef.current = null;

      }

    };


    animationRef.current =
      requestAnimationFrame(animateScore);


    return () => {

      if (animationRef.current !== null) {

        cancelAnimationFrame(
          animationRef.current
        );

      }

    };

  }, [percentage, reducedMotion, hasScore]);


  // Calculate progress offset

  const offset =
    circumference -
    (animatedScore / 100) * circumference;


  // Calculate animated endpoint position

  const angle =
    (animatedScore / 100) * 2 * Math.PI -
    Math.PI / 2;


  const endpointX =
    center + radius * Math.cos(angle);


  const endpointY =
    center + radius * Math.sin(angle);


  // Format displayed score

  const displayScore = Number(
    animatedScore.toFixed(1)
  );


  return (

    <div className="career-match-score">


      {/* Premium chart styling */}

      <style>{`

        .career-match-score {
          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          width: 100%;

          font-family:
            "Segoe UI",
            Arial,
            sans-serif;
        }

        .career-score-circle {
          position: relative;

          display: flex;

          align-items: center;

          justify-content: center;

          width: min(180px, 100%);

          aspect-ratio: 1;

          flex-shrink: 0;
        }

        .career-score-svg {
          display: block;

          width: 100%;

          height: 100%;

          overflow: visible;
        }


        /* Center information */

        .career-score-content {
          position: absolute;

          inset: 0;

          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          text-align: center;

          pointer-events: none;
        }

        .career-score-number {
          display: flex;

          align-items: baseline;

          justify-content: center;

          gap: 2px;

          line-height: 1;

          font-weight: 800;

          letter-spacing: -1.6px;

          font-size: 34px;

          font-variant-numeric: tabular-nums;
        }

        .career-score-number.decimal {
          font-size: 28px;

          letter-spacing: -1px;
        }

        .career-score-percent {
          font-size: 19px;

          font-weight: 700;

          letter-spacing: -0.5px;
        }

        .career-score-label {
          margin-top: 8px;

          color: #64748b;

          font-size: 11px;

          font-weight: 600;

          letter-spacing: 0.2px;
        }

        .career-score-unavailable {
          font-size: 32px;

          font-weight: 700;

          color: #94a3b8;
        }


        /* Responsive sizing */

        @media (max-width: 640px) {

          .career-score-circle {
            width: min(160px, 100%);
          }

          .career-score-number {
            font-size: 30px;
          }

          .career-score-number.decimal {
            font-size: 25px;
          }

          .career-score-percent {
            font-size: 17px;
          }

          .career-score-label {
            font-size: 10px;
          }

        }

      `}</style>


      {/* Circular analytics chart */}

      <div
        className="career-score-circle"
        role="img"
        aria-label={
          hasScore
            ? `${percentage}% skill coverage, ${details.label}`
            : "Match score unavailable"
        }
      >


        <svg
          className="career-score-svg"
          viewBox="0 0 160 160"
          aria-hidden="true"
        >


          {/* SVG gradient definitions */}

          <defs>


            {/* Dynamic gradient */}

            <linearGradient
              id={gradientId}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >

              <stop
                offset="0%"
                stopColor={details.startColor}
              />

              <stop
                offset="100%"
                stopColor={details.endColor}
              />

            </linearGradient>


            {/* Endpoint glow */}

            <filter
              id={glowId}
              x="-100%"
              y="-100%"
              width="300%"
              height="300%"
            >

              <feGaussianBlur
                stdDeviation="2.5"
                result="coloredBlur"
              />

              <feMerge>

                <feMergeNode in="coloredBlur" />

                <feMergeNode in="SourceGraphic" />

              </feMerge>

            </filter>

          </defs>


          {/* Outer decorative dashed ring */}

          <circle
            cx={center}
            cy={center}
            r="74"
            fill="none"
            stroke={details.glowColor}
            strokeWidth="1.5"
            strokeDasharray="2 5"
            strokeOpacity="0.30"
          />


          {/* Inner background */}

          <circle
            cx={center}
            cy={center}
            r="50"
            fill={details.background}
            fillOpacity="0.75"
          />


          {/* Background progress track */}

          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={details.trackColor}
            strokeWidth="11"
          />


          {/* Animated progress ring */}

          {animatedScore > 0 && (

            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 80 80)"
            />

          )}


          {/* Progress endpoint glow */}

          {animatedScore > 0 &&
            animatedScore < 100 && (

              <>

                <circle
                  cx={endpointX}
                  cy={endpointY}
                  r="7"
                  fill={details.glowColor}
                  opacity="0.25"
                  filter={`url(#${glowId})`}
                />


                {/* Progress endpoint */}

                <circle
                  cx={endpointX}
                  cy={endpointY}
                  r="4"
                  fill="white"
                  stroke={details.startColor}
                  strokeWidth="2"
                />

              </>

            )}

        </svg>


        {/* Animated score number */}

        <div className="career-score-content">

          {hasScore ? (

            <>

              <div
                className={`career-score-number ${
                  !Number.isInteger(displayScore)
                    ? "decimal"
                    : ""
                }`}
                style={{
                  color: details.textColor,
                }}
              >

                <span>

                  {displayScore}

                </span>


                <span className="career-score-percent">

                  %

                </span>

              </div>


              <p className="career-score-label">

                Skill Coverage

              </p>

            </>

          ) : (

            <>

              <div className="career-score-unavailable">

                —

              </div>

              <p className="career-score-label">

                Unavailable

              </p>

            </>

          )}

        </div>

      </div>

    </div>

  );

}

export default MatchScore;