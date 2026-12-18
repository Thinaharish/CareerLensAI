import { useState } from "react";

import {
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  AtSign,
  UserPlus,
  X,
} from "lucide-react";

import {
  motion as Motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import AuthLayout from "../components/AuthLayout";
import api from "../services/api";


const initialFormData = {
  first_name: "",
  last_name: "",
  username: "",
  email: "",
  password: "",
  confirm_password: "",
};


function Register({ onLogin }) {
  const reduceMotion = useReducedMotion();

  const [formData, setFormData] = useState(initialFormData);

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});

  const [success, setSuccess] = useState(false);


  // Handle input changes

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "password"
        ? { confirm_password: "" }
        : {}),
    }));

    setError("");
  };


  // Password strength indicator

  const getPasswordStrength = (password) => {
    if (!password) {
      return {
        level: 0,
        label: "",
        color: "bg-slate-200",
        text: "text-slate-500",
      };
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (password.length < 8 || score <= 2) {
      return {
        level: 1,
        label: "Weak",
        color: "bg-red-500",
        text: "text-red-600",
      };
    }

    if (score === 3) {
      return {
        level: 2,
        label: "Fair",
        color: "bg-orange-500",
        text: "text-orange-600",
      };
    }

    if (score <= 5) {
      return {
        level: 3,
        label: "Good",
        color: "bg-violet-500",
        text: "text-violet-600",
      };
    }

    return {
      level: 4,
      label: "Strong",
      color: "bg-emerald-500",
      text: "text-emerald-600",
    };
  };


  const strength = getPasswordStrength(formData.password);

  const passwordsMatch =
    formData.confirm_password.length > 0 &&
    formData.password === formData.confirm_password;

  const passwordsMismatch =
    formData.confirm_password.length > 0 &&
    formData.password !== formData.confirm_password;


  // Handle registration

  const handleRegister = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setFieldErrors({});

    const validationErrors = {};

    if (!formData.first_name.trim()) {
      validationErrors.first_name = "Enter your first name.";
    }

    if (!formData.username.trim()) {
      validationErrors.username = "Enter a username.";
    }

    if (!formData.email.trim()) {
      validationErrors.email = "Enter your email address.";
    }

    if (formData.password.length < 8) {
      validationErrors.password =
        "Use at least 8 characters.";
    }

    if (formData.password !== formData.confirm_password) {
      validationErrors.confirm_password =
        "Passwords do not match.";
    }

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,

        first_name: formData.first_name.trim(),

        last_name: formData.last_name.trim(),

        username: formData.username.trim(),

        email: formData.email.trim(),
      };

      await api.post("auth/register/", payload);

      setFormData(initialFormData);

      setShowPassword(false);
      setShowConfirmPassword(false);

      setSuccess(true);

    } catch (error) {
      const data = error.response?.data;

      if (!error.response) {
        setError(
          "Unable to connect to the server. Please try again."
        );

      } else if (data && typeof data === "object") {
        const errors = {};
        const generalErrors = [];

        Object.entries(data).forEach(([field, value]) => {
          const message = Array.isArray(value)
            ? value.join(" ")
            : typeof value === "string"
              ? value
              : "Please check the entered information.";

          if (Object.hasOwn(initialFormData, field)) {
            errors[field] = message;
          } else {
            generalErrors.push(message);
          }
        });

        setFieldErrors(errors);

        if (generalErrors.length > 0) {
          setError(generalErrors.join(" "));
        } else if (Object.keys(errors).length === 0) {
          setError("Unable to register. Please try again.");
        }

      } else {
        setError(
          "Registration failed. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };


  // Reusable input styling

  const inputStyle = (field) => `
    w-full rounded-xl
    border
    bg-[#F8F9FD]
    py-3 pl-11
    text-base sm:text-sm
    font-medium text-slate-900
    outline-none
    placeholder:font-normal
    placeholder:text-slate-500
    transition-all duration-200
    focus:bg-white
    focus:ring-4
    disabled:cursor-not-allowed
    disabled:opacity-70
    ${
      fieldErrors[field] ||
      (field === "confirm_password" && passwordsMismatch)
        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
        : field === "confirm_password" && passwordsMatch
          ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-100"
          : "border-slate-300 hover:border-violet-300 focus:border-violet-500 focus:ring-violet-100"
    }
  `;

  const labelStyle = `
    mb-1.5 block text-sm
    font-semibold text-slate-800
  `;

  const iconStyle = `
    pointer-events-none
    absolute left-3.5 top-1/2
    -translate-y-1/2
    text-slate-500
    transition-colors
    group-focus-within:text-violet-600
  `;

  const eyeButtonStyle = `
    absolute right-2 top-1/2
    flex h-9 w-9 -translate-y-1/2
    cursor-pointer items-center
    justify-center rounded-lg
    text-slate-500 transition-all
    hover:bg-violet-100
    hover:text-violet-700
    focus-visible:outline-2
    focus-visible:outline-violet-600
    disabled:cursor-not-allowed
  `;


  // Field error component

  const renderFieldError = (field) => {
    if (!fieldErrors[field]) return null;

    return (
      <p
        id={`${field}-error`}
        role="alert"
        className="mt-1.5 flex items-start
        gap-1.5 text-xs font-medium text-red-600"
      >
        <AlertCircle
          size={14}
          className="mt-0.5 shrink-0"
        />

        {fieldErrors[field]}
      </p>
    );
  };


  // Registration success screen

  if (success) {
    return (
      <AuthLayout>

        <Motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, scale: 0.95 }
          }
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 0.4,
          }}
          className="py-6 text-center"
          role="status"
        >

          <div
            className="mx-auto mb-6 flex h-24 w-24
            items-center justify-center
            rounded-full bg-emerald-50"
          >
            <div
              className="flex h-17 w-17
              items-center justify-center
              rounded-full bg-emerald-100"
            >
              <CheckCircle2
                size={40}
                className="text-emerald-600"
              />
            </div>
          </div>

          <h1
            className="text-3xl font-extrabold
            tracking-tight text-slate-900"
          >
            Account created!
          </h1>

          <p
            className="mt-4 text-sm
            leading-6 text-slate-500"
          >
            Welcome to CareerLens AI. Your account has
            been created successfully.
          </p>

          <div
            className="mt-6 rounded-2xl
            border border-violet-200
            bg-violet-50 p-5"
          >
            <Sparkles
              size={25}
              className="mx-auto mb-3 text-violet-600"
            />

            <p className="font-semibold text-violet-900">
              Your career workspace is ready
            </p>

            <p
              className="mt-2 text-sm
              leading-6 text-violet-700"
            >
              Sign in to upload your resume, compare jobs
              and explore your skill gaps.
            </p>
          </div>

          <button
            type="button"
            onClick={onLogin}
            className="mt-7 flex w-full
            cursor-pointer items-center
            justify-center gap-3
            rounded-xl bg-linear-to-r
            from-violet-700 to-indigo-600
            py-3.5 font-semibold text-white
            shadow-lg shadow-violet-200
            transition-all hover:brightness-110"
          >
            Continue to sign in

            <ArrowRight size={20} />
          </button>

        </Motion.div>

      </AuthLayout>
    );
  }


  return (
    <AuthLayout>

      <div className="w-full">

        {/* Page heading */}

        <div className="mb-5">

          <div
            className="mb-3 inline-flex items-center
            gap-2 rounded-full border
            border-violet-200 bg-violet-50
            px-3 py-1.5"
          >
            <Sparkles
              size={14}
              className="text-violet-600"
            />

            <span
              className="text-xs font-semibold
              tracking-wide text-violet-700"
            >
              Get started for free
            </span>
          </div>

          <h1
            className="text-3xl font-extrabold
            tracking-tight text-slate-900"
          >
            Create your
            <span className="text-violet-600">
              {" "}account
            </span>
          </h1>

          <p
            className="mt-2 text-sm
            leading-5 text-slate-500"
          >
            Start building your personalized career workspace.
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
              className="mb-4 flex items-start
              gap-3 rounded-xl border
              border-red-200 bg-red-50
              px-4 py-3"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <p
                className="min-w-0 flex-1 break-words
                text-sm font-medium text-red-700"
              >
                {error}
              </p>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
                className="cursor-pointer rounded-lg
                p-1 text-red-500 hover:bg-red-100"
              >
                <X size={16} />
              </button>

            </Motion.div>
          )}

        </AnimatePresence>


        {/* Registration form */}

        <form
          onSubmit={handleRegister}
          className="space-y-4"
          aria-busy={loading}
        >

          {/* First name and last name */}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            {/* First name */}

            <div>

              <label
                htmlFor="first_name"
                className={labelStyle}
              >
                First name
              </label>

              <div className="group relative">

                <User
                  size={18}
                  className={iconStyle}
                />

                <input
                  id="first_name"
                  type="text"
                  name="first_name"
                  placeholder="First name"
                  value={formData.first_name}
                  onChange={handleChange}
                  autoComplete="given-name"
                  disabled={loading}
                  required
                  aria-invalid={Boolean(fieldErrors.first_name)}
                  aria-describedby={
                    fieldErrors.first_name
                      ? "first_name-error"
                      : undefined
                  }
                  className={`${inputStyle("first_name")} pr-3`}
                />

              </div>

              {renderFieldError("first_name")}

            </div>


            {/* Last name */}

            <div>

              <label
                htmlFor="last_name"
                className={labelStyle}
              >
                Last name

                <span
                  className="ml-1 text-xs
                  font-normal text-slate-500"
                >
                  (Optional)
                </span>
              </label>

              <div className="group relative">

                <User
                  size={18}
                  className={iconStyle}
                />

                <input
                  id="last_name"
                  type="text"
                  name="last_name"
                  placeholder="Last name"
                  value={formData.last_name}
                  onChange={handleChange}
                  autoComplete="family-name"
                  disabled={loading}
                  aria-invalid={Boolean(fieldErrors.last_name)}
                  aria-describedby={
                    fieldErrors.last_name
                      ? "last_name-error"
                      : undefined
                  }
                  className={`${inputStyle("last_name")} pr-3`}
                />

              </div>

              {renderFieldError("last_name")}

            </div>

          </div>


          {/* Username */}

          <div>

            <label
              htmlFor="username"
              className={labelStyle}
            >
              Username
            </label>

            <div className="group relative">

              <AtSign
                size={18}
                className={iconStyle}
              />

              <input
                id="username"
                type="text"
                name="username"
                placeholder="Choose a username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                disabled={loading}
                required
                aria-invalid={Boolean(fieldErrors.username)}
                aria-describedby={
                  fieldErrors.username
                    ? "username-error"
                    : undefined
                }
                className={`${inputStyle("username")} pr-4`}
              />

            </div>

            {renderFieldError("username")}

          </div>


          {/* Email address */}

          <div>

            <label
              htmlFor="email"
              className={labelStyle}
            >
              Email address
            </label>

            <div className="group relative">

              <Mail
                size={18}
                className={iconStyle}
              />

              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                disabled={loading}
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email
                    ? "email-error"
                    : undefined
                }
                className={`${inputStyle("email")} pr-4`}
              />

            </div>

            {renderFieldError("email")}

          </div>


          {/* Password */}

          <div>

            <label
              htmlFor="password"
              className={labelStyle}
            >
              Password
            </label>

            <div className="group relative">

              <LockKeyhole
                size={18}
                className={iconStyle}
              />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                disabled={loading}
                required
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password
                    ? "password-help password-error"
                    : "password-help"
                }
                className={`${inputStyle("password")} pr-12`}
              />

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
                className={eyeButtonStyle}
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>


            {/* Password strength meter */}

            <div id="password-help" className="mt-2">

              <div
                className="flex items-center
                justify-between gap-3"
              >
                <p className="text-xs text-slate-500">
                  At least 8 characters
                </p>

                {formData.password && (
                  <span
                    aria-live="polite"
                    className={`text-xs font-semibold
                    ${strength.text}`}
                  >
                    {strength.label}
                  </span>
                )}

              </div>

              <div
                className="mt-2 grid grid-cols-4 gap-1.5"
                aria-hidden="true"
              >
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`h-1.5 rounded-full
                    transition-colors duration-300
                    ${
                      level <= strength.level
                        ? strength.color
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>

            </div>

            {renderFieldError("password")}

          </div>


          {/* Confirm password */}

          <div>

            <label
              htmlFor="confirm_password"
              className={labelStyle}
            >
              Confirm password
            </label>

            <div className="group relative">

              <LockKeyhole
                size={18}
                className={iconStyle}
              />

              <input
                id="confirm_password"
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                name="confirm_password"
                placeholder="Re-enter your password"
                value={formData.confirm_password}
                onChange={handleChange}
                autoComplete="new-password"
                disabled={loading}
                required
                aria-invalid={
                  passwordsMismatch ||
                  Boolean(fieldErrors.confirm_password)
                }
                aria-describedby={
                  fieldErrors.confirm_password
                    ? "confirm_password-error"
                    : "password-match"
                }
                className={`
                  ${inputStyle("confirm_password")}
                  pr-12
                `}
              />

              <button
                type="button"
                disabled={loading}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
                onClick={() =>
                  setShowConfirmPassword(
                    (previous) => !previous
                  )
                }
                className={eyeButtonStyle}
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>


            {/* Live password matching */}

            <div id="password-match" aria-live="polite">

              {passwordsMatch &&
                !fieldErrors.confirm_password && (
                  <p
                    className="mt-1.5 flex items-center
                    gap-1.5 text-xs font-medium
                    text-emerald-600"
                  >
                    <CheckCircle2 size={14} />

                    Passwords match
                  </p>
                )}

              {passwordsMismatch &&
                !fieldErrors.confirm_password && (
                  <p
                    className="mt-1.5 flex items-center
                    gap-1.5 text-xs font-medium
                    text-red-600"
                  >
                    <AlertCircle size={14} />

                    Passwords do not match
                  </p>
                )}

            </div>

            {renderFieldError("confirm_password")}

          </div>


          {/* Create account button */}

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
              gap-2.5 overflow-hidden
              rounded-xl bg-linear-to-r
              from-violet-700 via-violet-600
              to-indigo-600
              px-5 py-3.5
              font-semibold text-white
              shadow-lg shadow-violet-200
              transition-shadow duration-300
              hover:shadow-xl
              hover:shadow-violet-300/60
              focus-visible:outline-2
              focus-visible:outline-offset-4
              focus-visible:outline-violet-600
              disabled:cursor-not-allowed
              disabled:opacity-60"
            >

              <div
                aria-hidden="true"
                className="pointer-events-none
                absolute inset-0
                bg-linear-to-r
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

                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus size={19} />

                  Create account

                  <ArrowRight
                    size={19}
                    className="transition-transform
                    duration-200
                    motion-safe:group-hover:translate-x-1"
                  />
                </>
              )}

            </Motion.button>

          </div>

        </form>


        {/* Login navigation */}

        <div
          className="mt-5 flex flex-wrap
          items-center justify-center
          gap-2 border-t border-slate-200
          pt-5"
        >
          <p className="text-sm text-slate-500">
            Already have an account?
          </p>

          <button
            type="button"
            onClick={onLogin}
            disabled={loading}
            className="inline-flex cursor-pointer
            items-center gap-1.5 rounded-lg
            bg-violet-100 px-3 py-1.5
            text-sm font-semibold text-violet-700
            transition-all hover:bg-violet-200
            hover:text-violet-900
            disabled:cursor-not-allowed
            disabled:opacity-60"
          >
            Sign in

            <ArrowRight size={15} />
          </button>

        </div>

      </div>

    </AuthLayout>
  );
}

export default Register;  