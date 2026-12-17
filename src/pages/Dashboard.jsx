import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FolderKanban,
  ListTodo,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";
import { useTasks } from "../context/TaskContext";

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatDueDate(date) {
  if (!date) return "No deadline";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
  });
}

function StatCard({ title, value, note, icon: Icon, tone, href }) {
  return (
    <Link to={href} className={`dashboard-stat-card ${tone} group`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold text-slate-500">{title}</p>
          <p className="mt-4 text-[34px] font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{note}</p>
        </div>

        <span className="dashboard-stat-icon">
          <Icon size={19} />
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-200/60 pt-3">
        <span className="text-[11px] font-semibold text-blue-700">
          View tasks
        </span>
        <ArrowUpRight
          size={16}
          className="text-blue-600 transition duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </div>
    </Link>
  );
}

function UpcomingTask({ task, today }) {
  const overdue = task.dueDate && task.dueDate < today;
  const dueToday = task.dueDate === today;

  return (
    <Link to="/tasks" className="dashboard-upcoming-task group">
      <span className="dashboard-task-indicator" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-semibold text-slate-800 transition group-hover:text-blue-700">
          {task.title}
        </p>
        <p className="mt-1 truncate text-[10px] text-slate-400">
          {task.project || "Personal"}
        </p>
      </div>

      <span
        className={`shrink-0 text-[10px] font-semibold ${
          overdue
            ? "text-rose-600"
            : dueToday
              ? "text-amber-600"
              : "text-slate-400"
        }`}
      >
        {overdue ? "Overdue" : dueToday ? "Today" : formatDueDate(task.dueDate)}
      </span>
    </Link>
  );
}

export default function Dashboard() {
  const { tasks } = useTasks();

  const today = getTodayString();
  const currentDate = formatDate(new Date());

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;

    const overdue = tasks.filter(
      (task) => !task.completed && task.dueDate && task.dueDate < today,
    ).length;

    return {
      total: tasks.length,
      completed,
      overdue,
      inProgress: tasks.length - completed,
    };
  }, [tasks, today]);

  const completionRate = tasks.length
    ? Math.round((stats.completed / tasks.length) * 100)
    : 0;

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((task) => !task.completed)
      .sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      })
      .slice(0, 4);
  }, [tasks]);

  const projects = useMemo(() => {
    const grouped = {};

    tasks.forEach((task) => {
      const name = task.project?.trim() || "Personal";

      if (!grouped[name]) {
        grouped[name] = { name, total: 0, completed: 0 };
      }

      grouped[name].total += 1;

      if (task.completed) {
        grouped[name].completed += 1;
      }
    });

    return Object.values(grouped)
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);
  }, [tasks]);

  const statCards = [
    {
      title: "Total tasks",
      value: stats.total,
      note: "Across your workspace",
      icon: ListTodo,
      tone: "stat-blue",
      href: "/tasks",
    },
    {
      title: "In progress",
      value: stats.inProgress,
      note: "Still on your list",
      icon: Clock3,
      tone: "stat-violet",
      href: "/tasks?filter=In%20Progress",
    },
    {
      title: "Completed",
      value: stats.completed,
      note: "Successfully finished",
      icon: CheckCircle2,
      tone: "stat-green",
      href: "/tasks?filter=Completed",
    },
    {
      title: "Overdue",
      value: stats.overdue,
      note: "Needs your attention",
      icon: ArrowDownRight,
      tone: "stat-rose",
      href: "/tasks?filter=Overdue",
    },
  ];

  return (
    <div className="dashboard-page animate-fade-up">
      <header className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">YOUR WORKSPACE</p>
          <h1>Your dashboard</h1>
          <p className="dashboard-subtitle">
            {currentDate} · Here's what's happening with your work.
          </p>
        </div>

        <Link to="/tasks" className="dashboard-primary-button">
          <Plus size={16} />
          Manage tasks
        </Link>
      </header>

      <section className="dashboard-welcome">
        <div className="relative z-10 max-w-xl">
          <div className="dashboard-welcome-label">
            <Sparkles size={13} />
            YOUR PRODUCTIVITY SPACE
          </div>

          <h2>Make room for meaningful progress.</h2>

          <p>
            Keep your priorities clear, stay on top of deadlines and move your
            projects forward one task at a time.
          </p>

          <Link to="/tasks" className="dashboard-welcome-link">
            Open my tasks <ArrowRight size={15} />
          </Link>
        </div>

        <div className="dashboard-welcome-decoration" aria-hidden="true">
          <div className="dashboard-orbit dashboard-orbit-one" />
          <div className="dashboard-orbit dashboard-orbit-two" />
          <div className="dashboard-welcome-symbol">
            <Target size={38} strokeWidth={1.4} />
          </div>
        </div>
      </section>

      <section className="dashboard-stats-grid">
        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </section>

      <section className="dashboard-main-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Upcoming tasks</h2>
              <p>Your next priorities, all in one place.</p>
            </div>

            <Link to="/tasks" className="dashboard-text-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {upcomingTasks.length > 0 ? (
            <div className="dashboard-upcoming-list">
              {upcomingTasks.map((task) => (
                <UpcomingTask key={task.id} task={task} today={today} />
              ))}
            </div>
          ) : (
            <div className="dashboard-empty">
              <CheckCircle2 size={24} />
              <p>You're all caught up.</p>
              <span>There are no pending tasks at the moment.</span>
            </div>
          )}

          <Link to="/tasks" className="dashboard-panel-footer">
            Go to task management <ArrowRight size={14} />
          </Link>
        </div>

        <div className="dashboard-side-column">
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h2>Project overview</h2>
                <p>Progress from your tasks.</p>
              </div>
              <span className="dashboard-heading-icon">
                <FolderKanban size={17} />
              </span>
            </div>

            {projects.length > 0 ? (
              <div className="dashboard-project-list">
                {projects.map((project, index) => {
                  const percent = Math.round(
                    (project.completed / project.total) * 100,
                  );

                  return (
                    <Link
                      to="/tasks"
                      key={project.name}
                      className="dashboard-project-item"
                    >
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="truncate text-[11px] font-semibold text-slate-700">
                          {project.name}
                        </span>
                        <span className="shrink-0 text-[10px] text-slate-400">
                          {percent}%
                        </span>
                      </div>

                      <div className="dashboard-progress-track">
                        <div
                          className={`dashboard-progress-fill progress-${index}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <p className="mt-1.5 text-[10px] text-slate-400">
                        {project.completed} of {project.total} tasks completed
                      </p>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="dashboard-empty compact">
                <FolderKanban size={22} />
                <p>No projects yet</p>
                <span>Projects appear when you organise tasks.</span>
              </div>
            )}

            <Link to="/projects" className="dashboard-panel-footer">
              Explore projects <ArrowRight size={14} />
            </Link>
          </div>

          <div className="dashboard-progress-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-blue-100">
                  WORKSPACE PROGRESS
                </p>
                <h2 className="mt-1 text-[27px] font-bold tracking-tight text-white">
                  {completionRate}%
                </h2>
              </div>

              <div className="dashboard-progress-icon">
                <Target size={20} />
              </div>
            </div>

            <div className="dashboard-progress-track light mt-4">
              <div
                className="dashboard-progress-fill light"
                style={{ width: `${completionRate}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-[10px] text-blue-100/75">
              <span>{stats.completed} completed</span>
              <span>{stats.inProgress} remaining</span>
            </div>

            <p className="mt-4 text-[11px] leading-5 text-blue-100/80">
              {tasks.length === 0
                ? "Create your first task to start tracking your progress."
                : completionRate === 100
                  ? "Everything is complete. Great work."
                  : "Small steps add up. Keep making progress."}
            </p>
          </div>
        </div>
      </section>

      <section className="dashboard-bottom-note">
        <div className="dashboard-bottom-note-icon">
          <CalendarDays size={17} />
        </div>
        <div>
          <p>Stay organised</p>
          <span>
            Your task list is the single source of truth for your workspace.
          </span>
        </div>
        <Link to="/tasks" aria-label="Open tasks">
          <ArrowUpRight size={18} />
        </Link>
      </section>
    </div>
  );
}
