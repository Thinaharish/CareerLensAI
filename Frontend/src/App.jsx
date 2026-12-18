import { useState, useEffect, useCallback } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

// Layout and protected routes
import DashboardLayout from "./components/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Workspace pages
import Dashboard from "./pages/Dashboard";
import Resumes from "./pages/Resumes";
import Jobs from "./pages/Jobs";
import SkillGap from "./pages/SkillGap";
import Assistant from "./pages/Assistant";

// API services
import api, {
  setAccessToken,
  clearAccessToken,
  refreshAccessToken,
} from "./services/api";


function AppRoutes() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();


  // Restore session after browser refresh

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const token = await refreshAccessToken();

        if (active) {
          setSession({ access: token });
        }

      } catch (error) {
        if (active) {
          setSession(null);

          if (error.response?.status !== 401) {
            setError(
              "Unable to restore session. Please retry."
            );
          }
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };

  }, []);


  // Handle expired sessions

  useEffect(() => {
    const handleSessionExpired = () => {
      clearAccessToken();

      setSession(null);

      navigate("/login", {
        replace: true,
      });
    };

    window.addEventListener(
      "sessionExpired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "sessionExpired",
        handleSessionExpired
      );
    };

  }, [navigate]);


  // Handle successful login

  const handleLogin = (data) => {
    setAccessToken(data.access);

    setSession(data);

    navigate("/dashboard", {
      replace: true,
    });
  };


  // Handle logout

  const handleLogout = useCallback(async () => {
    try {
      await api.post("auth/logout/");

      clearAccessToken();

      setSession(null);

      navigate("/login", {
        replace: true,
      });

    } catch {
      window.alert(
        "Logout failed. Please check your connection and retry."
      );
    }

  }, [navigate]);


  // Loading screen

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col
        items-center justify-center
        bg-slate-50 gap-4"
      >

        <LoaderCircle
          className="animate-spin text-violet-600"
          size={45}
        />

        <p className="text-slate-500">
          Loading your workspace...
        </p>

      </div>
    );
  }


  // Server connection error

  if (error) {
    return (
      <div
        className="min-h-screen flex flex-col
        items-center justify-center
        bg-slate-50 gap-4"
      >

        <p className="text-red-600">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="bg-violet-600 text-white
          px-6 py-3 rounded-xl
          hover:bg-violet-700 transition
          cursor-pointer"
        >
          Retry
        </button>

      </div>
    );
  }


  return (
    <Routes>

      {/* Default route */}

      <Route
        path="/"
        element={
          <Navigate
            to={session ? "/dashboard" : "/login"}
            replace
          />
        }
      />


      {/* Login page */}

      <Route
        path="/login"
        element={
          session ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <Login
              onLogin={handleLogin}
              onRegister={() => navigate("/register")}
            />
          )
        }
      />


      {/* Registration page */}

      <Route
        path="/register"
        element={
          session ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <Register
              onLogin={() => navigate("/login")}
            />
          )
        }
      />


      {/* Protected workspace routes */}

      <Route
        element={
          <ProtectedRoute session={session}>
            <DashboardLayout
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      >

        {/* Dashboard */}

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />


        {/* Resume management */}

        <Route
          path="/resumes"
          element={<Resumes />}
        />


        {/* Job analysis */}

        <Route
          path="/jobs"
          element={<Jobs />}
        />


        {/* Skill gap analysis */}

        <Route
          path="/skill-gap"
          element={<SkillGap />}
        />


        {/* AI career assistant */}

        <Route
          path="/assistant"
          element={<Assistant />}
        />

      </Route>


      {/* Unknown URL fallback */}

      <Route
        path="*"
        element={
          <Navigate to="/" replace />
        }
      />

    </Routes>
  );
}


// Main application

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;