import { useState } from "react";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  ArrowUpRight,
  Sparkles,
  X,
} from "lucide-react";

import {
  motion as Motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import AuthLayout from "../components/AuthLayout";
import api from "../services/api";

function Login({ onLogin, onRegister }) {
  const reduceMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // Handle login
  const handleLogin = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("auth/login/", {
        email: email.trim(),
        password: password,
      });

      onLogin(response.data);

    } catch (error) {
      const data = error.response?.data;

      const detail =
        data?.detail ||
        data?.non_field_errors ||
        data?.email ||
        data?.password;

      const message = Array.isArray(detail)
        ? detail[0]
        : detail;

      if (!error.response) {
        setError(
          "Unable to connect to the server. Please try again."
        );

      } else if (typeof message === "string" && message) {
        setError(message);

      } else {
        setError(
          "Login failed. Please check your email and password."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  // Common input styling
  const inputStyle = `
    w-full rounded-xl
    border border-slate-300
    bg-[#F8F9FD]
    py-3.5 pl-12
    text-base sm:text-sm
    font-medium text-slate-900
    outline-none
    placeholder:font-normal
    placeholder:text-slate-500
    transition-all duration-200
    hover:border-violet-300
    focus:border-violet-500
    focus:bg-white
    focus:ring-4
    focus:ring-violet-100
    disabled:cursor-not-allowed
    disabled:opacity-70
  `;

  return (
    <AuthLayout>

      <div className="w-full">

        {/* Welcome section */}

        <div className="mb-7">

          <div
            className="mb-4 inline-flex items-center
            gap-2 rounded-full border
            border-violet-200 bg-violet-50
            px-3.5 py-1.5"
          >
            <Sparkles
              size={15}
              className="text-violet-600"
            />

            <span
              className="text-xs font-semibold
              tracking-wide text-violet-700"
            >
              CareerLens AI
            </span>
          </div>

          <h1
            className="text-3xl font-extrabold
            tracking-tight text-slate-900
            sm:text-[34px]"
          >
            Welcome back
            <span className="text-violet-600">!</span>
          </h1>

          <p
            className="mt-2 text-sm leading-6
            text-slate-500"
          >
            Sign in to access your career workspace.
          </p>

        </div>

        {/* Error notification */}

        <AnimatePresence>
          {error && (
            <Motion.div
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: -8 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
              }}
              role="alert"
              className="mb-5 flex items-start
              gap-3 rounded-xl border
              border-red-200 bg-red-50
              px-4 py-3.5"
            >
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <p
                className="min-w-0 flex-1 break-words
                text-sm font-medium leading-5
                text-red-700"
              >
                {error}
              </p>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
                className="shrink-0 cursor-pointer
                rounded-lg p-1 text-red-500
                transition hover:bg-red-100"
              >
                <X size={16} />
              </button>

            </Motion.div>
          )}
        </AnimatePresence>

        {/* Login form */}

        <form
          onSubmit={handleLogin}
          className="space-y-5"
          aria-busy={loading}
        >

          {/* Email address */}

          <div>

            <label
              htmlFor="email"
              className="mb-2 block text-sm
              font-semibold text-slate-800"
            >
              Email address
            </label>

            <div className="group relative">

              <Mail
                size={19}
                className="pointer-events-none
                absolute left-4 top-1/2
                -translate-y-1/2
                text-slate-500
                transition-colors
                group-focus-within:text-violet-600"
              />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);

                  if (error) setError("");
                }}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                disabled={loading}
                required
                className={`${inputStyle} pr-4`}
              />

            </div>

          </div>

          {/* Password */}

          <div>

            <label
              htmlFor="password"
              className="mb-2 block text-sm
              font-semibold text-slate-800"
            >
              Password
            </label>

            <div className="group relative">

              <LockKeyhole
                size={19}
                className="pointer-events-none
                absolute left-4 top-1/2
                -translate-y-1/2
                text-slate-500
                transition-colors
                group-focus-within:text-violet-600"
              />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);

                  if (error) setError("");
                }}
                autoComplete="current-password"
                disabled={loading}
                required
                className={`${inputStyle} pr-14`}
              />

              {/* Password visibility */}

              <button
                type="button"
                disabled={loading}
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                className="absolute right-2.5
                top-1/2 flex h-9 w-9
                -translate-y-1/2
                cursor-pointer items-center
                justify-center rounded-lg
                text-slate-500 transition-all
                hover:bg-violet-100
                hover:text-violet-700
                focus-visible:outline-2
                focus-visible:outline-violet-600
                disabled:cursor-not-allowed"
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>

            </div>

          </div>

          {/* Sign-in button */}

          <div className="pt-1">

            <Motion.button
              type="submit"
              disabled={loading}
              whileHover={
                loading || reduceMotion
                  ? undefined
                  : { y: -2 }
              }
              whileTap={
                loading || reduceMotion
                  ? undefined
                  : { scale: 0.98 }
              }
              className="group relative flex
              w-full cursor-pointer
              items-center justify-center
              gap-3 overflow-hidden
              rounded-xl
              bg-linear-to-r
              from-violet-700
              via-violet-600
              to-indigo-600
              px-6 py-3.5
              font-semibold text-white
              shadow-lg shadow-violet-200
              transition-shadow duration-300
              hover:shadow-xl
              hover:shadow-violet-300/60
              focus-visible:outline-2
              focus-visible:outline-offset-4
              focus-visible:outline-violet-600
              disabled:cursor-not-allowed
              disabled:opacity-70"
            >

              {/* Button highlight */}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute
                inset-0 bg-linear-to-r
                from-transparent via-white/10
                to-transparent opacity-0
                transition-opacity duration-300
                group-hover:opacity-100"
              />

              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />

                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span className="relative">
                    Sign in
                  </span>

                  <ArrowRight
                    size={20}
                    className="relative
                    transition-transform duration-200
                    motion-safe:group-hover:translate-x-1"
                  />
                </>
              )}

            </Motion.button>

          </div>

        </form>

        {/* Divider */}

        <div className="my-6 flex items-center gap-4">

          <div className="h-px flex-1 bg-slate-200" />

          <span
            className="text-xs font-medium
            text-slate-500"
          >
            New to CareerLens AI?
          </span>

          <div className="h-px flex-1 bg-slate-200" />

        </div>

        {/* Registration button */}

        <Motion.button
          type="button"
          onClick={onRegister}
          disabled={loading}
          whileHover={
            loading || reduceMotion
              ? undefined
              : { y: -2 }
          }
          whileTap={
            loading || reduceMotion
              ? undefined
              : { scale: 0.98 }
          }
          className="group flex w-full
          cursor-pointer items-center
          justify-center gap-2
          rounded-xl border
          border-violet-300
          bg-violet-50
          px-5 py-3.5
          text-sm font-semibold
          text-violet-700
          transition-colors duration-200
          hover:border-violet-500
          hover:bg-violet-100
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-violet-600
          disabled:cursor-not-allowed
          disabled:opacity-60"
        >
          Create a free account

          <ArrowUpRight
            size={18}
            className="transition-transform
            duration-200
            motion-safe:group-hover:translate-x-0.5
            motion-safe:group-hover:-translate-y-0.5"
          />

        </Motion.button>

      </div>

    </AuthLayout>
  );
}

export default Login;