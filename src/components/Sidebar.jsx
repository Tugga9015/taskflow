import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  CalendarDays,
  UserRound,
  ArrowUpRight,
  Layers3,
} from "lucide-react";

const navigation = [
  { label: "Overview", path: "/", icon: LayoutDashboard, end: true },
  { label: "My Tasks", path: "/tasks", icon: ListTodo },
  { label: "Projects", path: "/projects", icon: FolderKanban },
  { label: "Calendar", path: "/calendar", icon: CalendarDays },
];

export default function Sidebar() {
  return (
    <aside className="taskflow-sidebar hidden lg:flex fixed inset-y-0 left-0 z-40 w-69 flex-col border-r border-slate-200/80 bg-white/85 px-5 py-6 backdrop-blur-xl">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl">
          <img
            src="/favicon.png"
            alt="TaskFlow logo"
            className="h-full w-full object-contain"
          />
        </div>

        <div>
          <h1 className="text-[19px] font-bold tracking-tight text-slate-900">
            TaskFlow
          </h1>
          <p className="text-[11px] font-medium tracking-[0.16em] text-slate-400">
            PERSONAL WORKSPACE
          </p>
        </div>
      </div>

      <div className="mb-3 px-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
          Workspace
        </p>
      </div>

      <nav className="flex flex-col gap-1.5">
        {navigation.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            className={({ isActive }) =>
              `sidebar-nav-link group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[13px] font-semibold transition-all duration-200 ${
                isActive
                  ? "sidebar-nav-active bg-slate-900 text-white shadow-lg shadow-slate-900/10"
                  : "text-slate-500 hover:bg-slate-100/90 hover:text-slate-900"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  className={
                    isActive
                      ? "text-blue-300"
                      : "text-slate-400 transition-colors group-hover:text-blue-600"
                  }
                />
                <span>{label}</span>

                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-300" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="sidebar-workspace-card mb-5 overflow-hidden rounded-2xl border border-blue-100/80 bg-linear-to-br from-blue-50 via-white to-indigo-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
              <Layers3 size={16} />
            </div>
            <ArrowUpRight size={15} className="text-blue-400" />
          </div>

          <p className="sidebar-workspace-title text-xs font-bold text-slate-800">
            Your personal space
          </p>
          <p className="sidebar-workspace-description mt-1 text-[11px] leading-relaxed text-slate-500">
            Keep your tasks, projects and plans organised in one place.
          </p>
        </div>

        <NavLink
          to="/account"
          className={({ isActive }) =>
            `sidebar-account-link flex items-center gap-3 rounded-2xl border p-3 transition-all duration-200 ${
              isActive
                ? "sidebar-account-active border-blue-200 bg-blue-50"
                : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-slate-700 to-slate-900 text-sm font-bold text-white">
                TF
              </div>

              <div className="min-w-0 flex-1">
                <p className="sidebar-account-title truncate text-xs font-bold text-slate-800">
                  Account
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Profile & preferences
                </p>
              </div>

              <UserRound
                size={17}
                className={isActive ? "text-blue-600" : "text-slate-400"}
              />
            </>
          )}
        </NavLink>

        <p className="mt-5 px-2 text-[10px] text-slate-400">
          TaskFlow · Personal productivity
        </p>
      </div>
    </aside>
  );
}
