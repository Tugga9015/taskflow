import { useMemo, useState } from "react";
import {
  FolderKanban,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock3,
  X,
  FolderOpen,
  TrendingUp,
  CalendarDays,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext";

const projectColors = {
  blue: {
    dot: "bg-blue-500",
    icon: "bg-blue-50 text-blue-600",
    bar: "bg-blue-500",
  },
  violet: {
    dot: "bg-violet-500",
    icon: "bg-violet-50 text-violet-600",
    bar: "bg-violet-500",
  },
  emerald: {
    dot: "bg-emerald-500",
    icon: "bg-emerald-50 text-emerald-600",
    bar: "bg-emerald-500",
  },
  amber: {
    dot: "bg-amber-500",
    icon: "bg-amber-50 text-amber-600",
    bar: "bg-amber-500",
  },
  rose: {
    dot: "bg-rose-500",
    icon: "bg-rose-50 text-rose-600",
    bar: "bg-rose-500",
  },
  cyan: {
    dot: "bg-cyan-500",
    icon: "bg-cyan-50 text-cyan-600",
    bar: "bg-cyan-500",
  },
};

const colorOptions = Object.keys(projectColors);

function formatDate(date) {
  if (!date) return "No due date";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function ProjectModal({ project, onClose, onSave }) {
  const [name, setName] = useState(project?.name || "");
  const [description, setDescription] = useState(project?.description || "");
  const [color, setColor] = useState(project?.color || "blue");

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      description: description.trim(),
      color,
    });
  }

  return (
    <div
      className="project-modal fixed inset-0 z-100 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="project-modal-card w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <span className="text-[11px] font-bold tracking-[0.12em] text-blue-600">
              PROJECT WORKSPACE
            </span>

            <h2 className="mt-2 text-xl font-bold text-slate-900">
              {project ? "Edit project" : "Create a project"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Keep your work organised in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="project-icon-button"
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>

        <label className="project-form-label">
          Project name
          <input
            autoFocus
            required
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Website redesign"
            className="project-field"
          />
        </label>

        <label className="project-form-label">
          Description
          <textarea
            rows={3}
            maxLength={180}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What is this project about?"
            className="project-field resize-none"
          />
        </label>

        <div className="mb-6">
          <span className="project-form-label-text">Project colour</span>

          <div className="mt-3 flex flex-wrap gap-3">
            {colorOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setColor(option)}
                aria-label={`Choose ${option}`}
                aria-pressed={color === option}
                className={`project-color-option ${
                  color === option ? "selected" : ""
                }`}
              >
                <span
                  className={`h-6 w-6 rounded-full ${projectColors[option].dot}`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="task-secondary-button"
          >
            Cancel
          </button>

          <button type="submit" className="task-submit-button">
            {project ? (
              <>
                <CheckCircle2 size={17} />
                Save changes
              </>
            ) : (
              <>
                <Plus size={17} />
                Create project
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function ProjectStat({ icon: Icon, label, value, tone }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <article className="project-stat-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>

        <div
          className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
    </article>
  );
}

function ProjectCard({ project, tasks, onOpen, onEdit, onDelete }) {
  const projectTasks = tasks.filter((task) => task.project === project.name);

  const completed = projectTasks.filter((task) => task.completed).length;

  const remaining = projectTasks.length - completed;

  const progress = projectTasks.length
    ? Math.round((completed / projectTasks.length) * 100)
    : 0;

  const colors = projectColors[project.color] || projectColors.blue;

  return (
    <article className="project-card group">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={onOpen}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          aria-label={`Open ${project.name}`}
        >
          <div
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${colors.icon}`}
          >
            <FolderKanban size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-slate-900 transition-colors group-hover:text-blue-600">
              {project.name}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {projectTasks.length}{" "}
              {projectTasks.length === 1 ? "task" : "tasks"}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${project.name}`}
            title="Edit project"
            className="project-icon-button"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${project.name}`}
            title="Delete project"
            className="project-icon-button delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <p className="project-description">
        {project.description || "No description added for this project."}
      </p>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">
            Project progress
          </span>

          <span className="text-sm font-bold text-slate-800">{progress}%</span>
        </div>

        <div className="project-progress-track">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${colors.bar}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={15} className="text-emerald-500" />
            {completed} done
          </span>

          <span className="flex items-center gap-1.5">
            <Clock3 size={15} className="text-amber-500" />
            {remaining} left
          </span>
        </div>

        <button type="button" onClick={onOpen} className="project-view-button">
          View project
          <ArrowUpRight size={16} />
        </button>
      </div>
    </article>
  );
}

function DetailStat({ label, value }) {
  return (
    <div className="project-detail-stat">
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}

function ProjectDetails({ project, tasks, onBack, onEdit, onToggleTask }) {
  const projectTasks = tasks
    .filter((task) => task.project === project.name)
    .sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      return a.dueDate.localeCompare(b.dueDate);
    });

  const completed = projectTasks.filter((task) => task.completed).length;

  const remaining = projectTasks.length - completed;

  const progress = projectTasks.length
    ? Math.round((completed / projectTasks.length) * 100)
    : 0;

  const colors = projectColors[project.color] || projectColors.blue;

  return (
    <section className="animate-fade-up">
      <button type="button" onClick={onBack} className="project-back-button">
        <ArrowUpRight size={16} className="rotate-[-135deg]" />
        Back to projects
      </button>

      <article className="project-detail-hero">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex min-w-0 items-start gap-4">
            <div
              className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${colors.icon}`}
            >
              <FolderKanban size={25} />
            </div>

            <div className="min-w-0">
              <span className="text-xs font-bold tracking-wider text-blue-600">
                PROJECT OVERVIEW
              </span>

              <h1 className="mt-2 wrap-break-word text-2xl font-bold tracking-tight text-slate-900">
                {project.name}
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                {project.description || "No project description added yet."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="project-secondary-action"
          >
            <Pencil size={16} />
            Edit project
          </button>
        </div>

        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">
              Overall progress
            </span>

            <span className="text-lg font-bold text-slate-900">
              {progress}%
            </span>
          </div>

          <div className="project-progress-track large">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${colors.bar}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <DetailStat label="Total tasks" value={projectTasks.length} />
          <DetailStat label="Completed" value={completed} />
          <DetailStat label="Remaining" value={remaining} />
        </div>
      </article>

      <section className="project-detail-list">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Project tasks</h2>

            <p className="mt-1 text-sm text-slate-500">
              Track and update the tasks assigned to this project.
            </p>
          </div>

          <Link to="/tasks" className="project-secondary-action">
            Manage tasks
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {projectTasks.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {projectTasks.map((task) => (
              <article
                key={task.id}
                className={`project-task-row ${
                  task.completed ? "completed" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className={`project-task-check ${
                    task.completed ? "checked" : ""
                  }`}
                  aria-label={
                    task.completed
                      ? "Mark task as pending"
                      : "Mark task as completed"
                  }
                  title={
                    task.completed ? "Mark as pending" : "Mark as completed"
                  }
                >
                  {task.completed ? (
                    <CheckCircle2 size={21} />
                  ) : (
                    <Circle size={21} />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <p className="wrap-break-word text-sm font-semibold text-slate-800">
                    {task.title}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      {formatDate(task.dueDate)}
                    </span>

                    <span>{task.priority || "Medium"} priority</span>
                  </div>
                </div>

                <span
                  className={`project-task-status ${
                    task.completed ? "done" : "pending"
                  }`}
                >
                  {task.completed ? "Completed" : "In progress"}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
              <FolderOpen size={25} />
            </div>

            <h3 className="text-lg font-bold text-slate-800">
              No tasks in this project yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Assign tasks to this project from your Tasks page to start
              tracking its progress.
            </p>

            <Link to="/tasks" className="task-submit-button mt-5 inline-flex">
              <Plus size={17} />
              Go to tasks
            </Link>
          </div>
        )}
      </section>
    </section>
  );
}

export default function Projects() {
  const {
    tasks,
    projects,
    addProject,
    updateProject,
    deleteProject,
    toggleTask,
  } = useTasks();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const safeProjects = projects || [];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const safeTasks = tasks || [];

  const filteredProjects = useMemo(() => {
    return safeProjects.filter((project) =>
      `${project.name} ${project.description || ""}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [safeProjects, search]);

  const stats = useMemo(() => {
    const completedTasks = safeTasks.filter((task) => task.completed).length;

    const activeProjects = safeProjects.filter((project) =>
      safeTasks.some(
        (task) => task.project === project.name && !task.completed,
      ),
    ).length;

    return {
      total: safeProjects.length,
      active: activeProjects,
      completed: safeProjects.length - activeProjects,
      tasks: safeTasks.length,
      completion: safeTasks.length
        ? Math.round((completedTasks / safeTasks.length) * 100)
        : 0,
      completedTasks,
    };
  }, [safeProjects, safeTasks]);

  function openCreateModal() {
    setEditingProject(null);
    setShowModal(true);
  }

  function openEditModal(project) {
    setEditingProject(project);
    setShowModal(true);
  }

  function saveProject(values) {
    if (editingProject) {
      updateProject(editingProject.id, values);

      if (selectedProject?.id === editingProject.id) {
        setSelectedProject((current) => ({
          ...current,
          ...values,
        }));
      }
    } else {
      addProject(values);
    }

    setShowModal(false);
    setEditingProject(null);
  }

  function handleDelete(project) {
    const confirmed = window.confirm(
      `Delete "${project.name}"? Its tasks will remain saved, but they will no longer be assigned to this project.`,
    );

    if (!confirmed) return;

    deleteProject(project.id);

    if (selectedProject?.id === project.id) {
      setSelectedProject(null);
    }
  }

  return (
    <div className="projects-page mx-auto max-w-6xl animate-fade-up">
      <style>{`
        .projects-page {
          color: #172033;
          font-size: 15px;
        }

        .project-card,
        .project-stat-card,
        .project-detail-hero,
        .project-detail-list {
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          background: #fff;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.035);
          transition:
            transform 220ms ease,
            box-shadow 220ms ease,
            border-color 220ms ease,
            background-color 220ms ease;
        }

        .project-card {
          padding: 21px;
        }

        .project-card:hover,
        .project-stat-card:hover {
          transform: translateY(-3px);
          border-color: #bfdbfe;
          box-shadow: 0 12px 28px rgba(15, 23, 42, 0.075);
        }

        .project-description {
          min-height: 48px;
          margin-top: 19px;
          color: #64748b;
          font-size: 14px;
          line-height: 1.7;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .project-progress-track {
          height: 8px;
          overflow: hidden;
          border-radius: 999px;
          background: #edf1f6;
        }

        .project-progress-track.large {
          height: 11px;
        }

        .project-stat-card {
          padding: 20px;
        }

        .project-detail-hero {
          padding: 24px;
          margin-bottom: 22px;
        }

        .project-detail-list {
          overflow: hidden;
        }

        .project-detail-stat {
          padding: 15px;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          background: #f8fafc;
        }

        .project-task-row {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 18px 22px;
          transition: background-color 180ms ease;
        }

        .project-task-row:hover {
          background: #f8fafc;
        }

        .project-task-row.completed > div p:first-child {
          color: #94a3b8;
          text-decoration: line-through;
        }

        .project-task-check {
          display: grid;
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          place-items: center;
          color: #94a3b8;
          border-radius: 10px;
          transition: background 180ms ease, color 180ms ease;
        }

        .project-task-check:hover {
          color: #2563eb;
          background: #eff6ff;
        }

        .project-task-check.checked {
          color: #10b981;
        }

        .project-task-status {
          flex-shrink: 0;
          padding: 6px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 700;
        }

        .project-task-status.done {
          color: #059669;
          background: #ecfdf5;
        }

        .project-task-status.pending {
          color: #b7791f;
          background: #fffbeb;
        }

        .project-icon-button {
          display: grid;
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 10px;
          color: #94a3b8;
          transition:
            background 180ms ease,
            color 180ms ease,
            transform 180ms ease;
        }

        .project-icon-button:hover {
          color: #2563eb;
          background: #eff6ff;
          transform: translateY(-1px);
        }

        .project-icon-button.delete:hover {
          color: #e11d48;
          background: #fff1f2;
        }

        .project-view-button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #2563eb;
          font-size: 13px;
          font-weight: 700;
          transition: gap 180ms ease;
        }

        .project-view-button:hover {
          gap: 11px;
        }

        .project-secondary-action {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 40px;
          padding: 9px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
          color: #475569;
          background: #fff;
          font-size: 13px;
          font-weight: 650;
          transition: all 180ms ease;
        }

        .project-secondary-action:hover {
          border-color: #bfdbfe;
          color: #2563eb;
          background: #eff6ff;
        }

        .project-back-button {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 20px;
          color: #64748b;
          font-size: 14px;
          font-weight: 650;
          transition: color 180ms ease;
        }

        .project-back-button:hover {
          color: #2563eb;
        }

        .project-form-label {
          display: block;
          margin-bottom: 18px;
          color: #334155;
          font-size: 14px;
          font-weight: 700;
        }

        .project-form-label-text {
          color: #334155;
          font-size: 14px;
          font-weight: 700;
        }

        .project-field {
          display: block;
          width: 100%;
          margin-top: 9px;
          padding: 11px 13px;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
          background: #fff;
          color: #172033;
          font-size: 14px;
          outline: none;
          transition: border-color 180ms ease, box-shadow 180ms ease;
        }

        .project-field:focus {
          border-color: #60a5fa;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
        }

        .project-field::placeholder {
          color: #94a3b8;
        }

        .project-color-option {
          display: grid;
          width: 38px;
          height: 38px;
          place-items: center;
          border-radius: 50%;
          transition: transform 180ms ease, box-shadow 180ms ease;
        }

        .project-color-option:hover {
          transform: scale(1.08);
        }

        .project-color-option.selected {
          box-shadow: 0 0 0 2px #3b82f6, 0 0 0 5px white;
        }

        .projects-page button:focus-visible,
        .projects-page a:focus-visible,
        .projects-page input:focus-visible,
        .projects-page textarea:focus-visible {
          outline: 3px solid rgba(59, 130, 246, 0.4);
          outline-offset: 3px;
        }

        html[data-theme="dark"] .projects-page {
          color: #e6edf7;
        }

        html[data-theme="dark"] .project-card,
        html[data-theme="dark"] .project-stat-card,
        html[data-theme="dark"] .project-detail-hero,
        html[data-theme="dark"] .project-detail-list,
        html[data-theme="dark"] .project-modal-card {
          background: #182437;
          border-color: #2b3a50;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.12);
        }

        html[data-theme="dark"] .project-card:hover,
        html[data-theme="dark"] .project-stat-card:hover {
          border-color: #527dbd;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
        }

        html[data-theme="dark"] .projects-page .text-slate-900,
        html[data-theme="dark"] .projects-page .text-slate-800,
        html[data-theme="dark"] .projects-page .text-slate-700 {
          color: #e6edf7 !important;
        }

        html[data-theme="dark"] .projects-page .text-slate-600,
        html[data-theme="dark"] .projects-page .text-slate-500 {
          color: #a7b5c8 !important;
        }

        html[data-theme="dark"] .projects-page .text-slate-400 {
          color: #8494aa !important;
        }

        html[data-theme="dark"] .projects-page .border-slate-200,
        html[data-theme="dark"] .projects-page .border-slate-100 {
          border-color: #2b3a50 !important;
        }

        html[data-theme="dark"] .project-description {
          color: #a7b5c8;
        }

        html[data-theme="dark"] .project-detail-stat {
          background: #202f44;
          border-color: #2b3a50;
        }

        html[data-theme="dark"] .project-progress-track {
          background: #2b3a50;
        }

        html[data-theme="dark"] .project-task-row:hover {
          background: #202f44;
        }

        html[data-theme="dark"] .project-secondary-action {
          color: #c5d2e4;
          background: #202f44;
          border-color: #35465e;
        }

        html[data-theme="dark"] .project-secondary-action:hover {
          color: #9fc3ff;
          background: #263d5e;
          border-color: #527dbd;
        }

        html[data-theme="dark"] .project-field {
          background: #202f44;
          border-color: #3a4b63;
          color: #e6edf7;
        }

        html[data-theme="dark"] .project-form-label,
        html[data-theme="dark"] .project-form-label-text {
          color: #d5dfed;
        }

        html[data-theme="dark"] .project-color-option.selected {
          box-shadow: 0 0 0 2px #60a5fa, 0 0 0 5px #182437;
        }

        html[data-theme="dark"] .project-icon-button:hover {
          background: #263d5e;
          color: #9fc3ff;
        }

        html[data-theme="dark"] .project-icon-button.delete:hover {
          background: #482a36;
          color: #fda4af;
        }

        html[data-theme="dark"] .projects-page .bg-blue-50 {
          background-color: #203a60;
        }

        html[data-theme="dark"] .projects-page .text-blue-600 {
          color: #8bb4ff;
        }

        html[data-theme="dark"] .projects-page .bg-violet-50 {
          background-color: #392d58;
        }

        html[data-theme="dark"] .projects-page .bg-emerald-50 {
          background-color: #183e38;
        }

        html[data-theme="dark"] .projects-page .bg-amber-50 {
          background-color: #493a20;
        }

        html[data-theme="dark"] .projects-page .bg-rose-50 {
          background-color: #482a36;
        }

        html[data-theme="dark"] .projects-page .bg-cyan-50 {
          background-color: #1b3d4a;
        }

        @media (max-width: 640px) {
          .project-detail-hero {
            padding: 18px;
          }

          .project-task-row {
            align-items: flex-start;
            gap: 10px;
            padding: 16px;
          }

          .project-task-status {
            font-size: 10px;
            padding: 5px 7px;
          }

          .project-detail-stat {
            padding: 11px 8px;
          }

          .project-detail-stat p:first-child {
            font-size: 21px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .projects-page *,
          .projects-page *::before,
          .projects-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {selectedProject ? (
        <ProjectDetails
          project={selectedProject}
          tasks={safeTasks}
          onBack={() => setSelectedProject(null)}
          onEdit={() => openEditModal(selectedProject)}
          onToggleTask={toggleTask}
        />
      ) : (
        <>
          <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-2 text-xs font-bold tracking-[0.14em] text-blue-600">
                WORKSPACE / PROJECT MANAGEMENT
              </p>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                Projects
              </h1>

              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                Organise your work, track progress and keep every project moving
                forward.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="dashboard-primary-button"
            >
              <Plus size={18} />
              Create project
            </button>
          </header>

          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <ProjectStat
              icon={FolderKanban}
              label="Total projects"
              value={stats.total}
              tone="blue"
            />

            <ProjectStat
              icon={Clock3}
              label="Active projects"
              value={stats.active}
              tone="amber"
            />

            <ProjectStat
              icon={CheckCircle2}
              label="Completed projects"
              value={stats.completed}
              tone="emerald"
            />
          </section>

          <section className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Your projects
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {safeProjects.length}{" "}
                {safeProjects.length === 1 ? "project" : "projects"} in your
                workspace
              </p>
            </div>

            <label className="relative w-full sm:w-72">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects..."
                aria-label="Search projects"
                className="project-field mt-0! h-11 pl-10 pr-10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
            </label>
          </section>

          {filteredProjects.length > 0 ? (
            <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  tasks={safeTasks}
                  onOpen={() => setSelectedProject(project)}
                  onEdit={() => openEditModal(project)}
                  onDelete={() => handleDelete(project)}
                />
              ))}
            </section>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                {search ? <Search size={25} /> : <FolderOpen size={25} />}
              </div>

              <h3 className="text-xl font-bold text-slate-800">
                {search ? "No projects found" : "Start your first project"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {search
                  ? "Try another search term to find what you are looking for."
                  : "Create a project to organise related tasks and follow your progress in one place."}
              </p>

              {!search && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="dashboard-primary-button mt-5"
                >
                  <Plus size={17} />
                  Create your first project
                </button>
              )}
            </div>
          )}

          <section className="mt-8 overflow-hidden rounded-2xl bg-slate-900 p-5 text-white shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-blue-300">
                  <TrendingUp size={20} />
                </div>

                <div>
                  <p className="text-sm font-bold text-white">
                    Workspace progress
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Based on all tasks in your workspace
                  </p>
                </div>
              </div>

              <p className="text-3xl font-bold tracking-tight">
                {stats.completion}%
              </p>
            </div>

            <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-blue-400 transition-all duration-700 ease-out"
                style={{ width: `${stats.completion}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-slate-400">
              {stats.completedTasks} of {stats.tasks} tasks completed
            </p>
          </section>
        </>
      )}

      {showModal && (
        <ProjectModal
          project={editingProject}
          onClose={() => {
            setShowModal(false);
            setEditingProject(null);
          }}
          onSave={saveProject}
        />
      )}
    </div>
  );
}
