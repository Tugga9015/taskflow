import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  UserRound,
} from "lucide-react";

const links = [
  { label: "Home", path: "/", icon: LayoutDashboard, end: true },
  { label: "Tasks", path: "/tasks", icon: ListTodo },
  { label: "Projects", path: "/projects", icon: FolderKanban },
  { label: "Account", path: "/account", icon: UserRound },
];

export default function BottomNav() {
  return (
    <nav className="glass-dock fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-32px)] max-w-107.5 -translate-x-1/2 items-center justify-around rounded-[25px] px-2 py-2 lg:hidden">
      {links.map(({ label, path, icon: Icon, end }) => (
        <NavLink
          key={path}
          to={path}
          end={end}
          className={({ isActive }) =>
            `flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[18px] px-2 py-2 transition-all duration-200 ${
              isActive
                ? "bg-slate-900 text-white shadow-md shadow-slate-900/15"
                : "text-slate-500 hover:bg-white/60 hover:text-slate-900"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} />
              <span className="text-[10px] font-semibold">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
