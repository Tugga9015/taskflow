import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import BottomNav from "./components/BottomNav";

import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Projects from "./pages/Projects";
import Calendar from "./pages/Calendar";
import Account from "./pages/Account";

function ComingSoon({ title, description }) {
  return (
    <div className="mx-auto max-w-6xl animate-fade-up">
      <div className="mb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
          TaskFlow workspace
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>

      <div className="rounded-[26px] border border-slate-200/80 bg-white p-8 text-center shadow-sm sm:p-14">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <span className="text-xl font-bold">TF</span>
        </div>

        <h2 className="mt-5 text-lg font-bold text-slate-900">Coming soon</h2>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
          This section is being developed as part of your TaskFlow workspace.
        </p>
      </div>
    </div>
  );
}

function ThemeSync() {
  useEffect(() => {
    function applySavedTheme() {
      try {
        const saved = JSON.parse(
          localStorage.getItem("taskflow-profile") || "{}",
        );

        const appearance = saved.appearance || "Light";

        const dark =
          appearance === "Dark" ||
          (appearance === "System" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches);

        document.documentElement.dataset.theme = dark ? "dark" : "light";
      } catch {
        document.documentElement.dataset.theme = "light";
      }
    }

    applySavedTheme();

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    media.addEventListener("change", applySavedTheme);

    return () => {
      media.removeEventListener("change", applySavedTheme);
    };
  }, []);

  return null;
}

export default function App() {
  return (
    <div className="app-shell min-h-screen lg:flex">
      <ThemeSync />

      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="min-h-screen min-w-0 flex-1 px-4 pb-28 pt-7 sm:px-7 lg:ml-69 lg:px-10 lg:py-9 lg:pb-10">
        <Routes>
          <Route path="/" element={<Dashboard />} />

          <Route path="/tasks" element={<Tasks />} />

          <Route path="/projects" element={<Projects />} />

          <Route path="/calendar" element={<Calendar />} />

          <Route path="/account" element={<Account />} />

          <Route
            path="*"
            element={
              <ComingSoon
                title="Page not found"
                description="The page you're looking for doesn't exist."
              />
            }
          />
        </Routes>
      </main>

      {/* Mobile navigation */}
      <BottomNav />
    </div>
  );
}
