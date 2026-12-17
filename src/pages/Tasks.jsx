import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDownWideNarrow,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Edit3,
  ListFilter,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useTasks } from "../context/TaskContext";

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDueDate(date) {
  if (!date) return "No deadline";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function TaskForm({ initialTask, projects = [], onClose, onSave }) {
  const [title, setTitle] = useState(initialTask?.title || "");
  const [project, setProject] = useState(initialTask?.project || "");
  const [priority, setPriority] = useState(initialTask?.priority || "Medium");
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || "");

  function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      project: project || "Personal",
      priority,
      dueDate,
    });
  }

  return (
    <div
      className="task-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="task-form-modal" onSubmit={handleSubmit}>
        <div className="task-form-heading">
          <div>
            <span className="task-form-eyebrow">
              {initialTask ? "UPDATE YOUR WORK" : "NEW WORK ITEM"}
            </span>

            <h2>{initialTask ? "Edit task" : "Create a task"}</h2>

            <p>
              {initialTask
                ? "Make changes to your task details."
                : "Give your next task the details it needs."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="task-form-close"
            aria-label="Close form"
          >
            <X size={19} />
          </button>
        </div>

        <div className="task-form-fields">
          <label className="task-form-field full">
            <span>Task name</span>
            <input
              autoFocus
              required
              maxLength={100}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs to get done?"
            />
          </label>

          <label className="task-form-field full">
            <span>Assign to project</span>

            <select
              value={project}
              onChange={(event) => setProject(event.target.value)}
            >
              <option value="">No project / Personal</option>

              {projects.map((item) => (
                <option key={item.id || item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>

            <small>
              Choose an existing project or keep this task under Personal.
            </small>
          </label>

          <label className="task-form-field">
            <span>Priority</span>
            <select
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>

          <label className="task-form-field">
            <span>Due date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </label>
        </div>

        <div className="task-form-actions">
          <button
            type="button"
            onClick={onClose}
            className="task-secondary-button"
          >
            Cancel
          </button>

          <button type="submit" className="task-submit-button">
            {initialTask ? (
              <>
                <Check size={17} /> Save changes
              </>
            ) : (
              <>
                <Plus size={17} /> Create task
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const today = getTodayString();

  const overdue = !task.completed && task.dueDate && task.dueDate < today;

  const dueToday = !task.completed && task.dueDate === today;

  const priorityClass = {
    High: "priority-high",
    Medium: "priority-medium",
    Low: "priority-low",
  };

  return (
    <article
      className={`task-workspace-card ${task.completed ? "is-completed" : ""}`}
    >
      <button
        type="button"
        className={`task-complete-button ${task.completed ? "checked" : ""}`}
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? "Mark as pending" : "Mark as completed"}
      >
        {task.completed ? (
          <Check size={16} strokeWidth={3} />
        ) : (
          <Circle size={20} strokeWidth={1.7} />
        )}
      </button>

      <div className="task-card-main">
        <div className="task-card-title-row">
          <h3>{task.title}</h3>

          {task.completed && (
            <span className="task-completed-label">Completed</span>
          )}
        </div>

        <div className="task-card-meta">
          <span className="task-project-name">
            {task.project || "Personal"}
          </span>

          <span className="task-meta-divider" />

          <span
            className={`task-priority ${
              priorityClass[task.priority] || "priority-medium"
            }`}
          >
            {task.priority || "Medium"} priority
          </span>
        </div>
      </div>

      <div
        className={`task-due-date ${
          overdue ? "overdue" : dueToday ? "due-today" : ""
        }`}
      >
        <CalendarDays size={16} />

        <span>
          {overdue
            ? `Overdue · ${formatDueDate(task.dueDate)}`
            : dueToday
              ? "Due today"
              : formatDueDate(task.dueDate)}
        </span>
      </div>

      <div className="task-card-actions">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label="Edit task"
          title="Edit task"
        >
          <Edit3 size={17} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label="Delete task"
          title="Delete task"
          className="delete-action"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}

export default function Tasks() {
  const { tasks, projects, addTask, updateTask, toggleTask, deleteTask } =
    useTasks();

  const [searchParams, setSearchParams] = useSearchParams();

  const requestedFilter = searchParams.get("filter");

  const allowedFilters = ["All", "In Progress", "Completed", "Overdue"];

  const filter = allowedFilters.includes(requestedFilter)
    ? requestedFilter
    : "All";

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const today = getTodayString();

  const counts = useMemo(() => {
    return {
      all: tasks.length,
      pending: tasks.filter((task) => !task.completed).length,
      completed: tasks.filter((task) => task.completed).length,
      overdue: tasks.filter(
        (task) => !task.completed && task.dueDate && task.dueDate < today,
      ).length,
    };
  }, [tasks, today]);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const text = `${task.title} ${task.project || ""}`.toLowerCase();

        const matchesSearch = text.includes(search.toLowerCase());

        const matchesFilter =
          filter === "All" ||
          (filter === "In Progress" && !task.completed) ||
          (filter === "Completed" && task.completed) ||
          (filter === "Overdue" &&
            !task.completed &&
            task.dueDate &&
            task.dueDate < today);

        const matchesPriority =
          priorityFilter === "All" || task.priority === priorityFilter;

        return matchesSearch && matchesFilter && matchesPriority;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }

        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;

        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, search, filter, priorityFilter, today]);

  function changeFilter(nextFilter) {
    if (nextFilter === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ filter: nextFilter });
    }
  }

  function openNewTask() {
    setEditingTask(null);
    setShowForm(true);
  }

  function openEditTask(task) {
    setEditingTask(task);
    setShowForm(true);
  }

  function saveTask(data) {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask(data);
    }

    setShowForm(false);
    setEditingTask(null);
  }

  function removeTask(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (confirmed) deleteTask(id);
  }

  return (
    <div className="tasks-page animate-fade-up">
      <header className="tasks-heading">
        <div>
          <p className="tasks-eyebrow">WORKSPACE / TASK MANAGEMENT</p>

          <h1>My tasks</h1>

          <p className="tasks-subtitle">
            Organise your workload, manage priorities and keep moving forward.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewTask}
          className="dashboard-primary-button"
        >
          <Plus size={18} />
          Create a task
        </button>
      </header>

      <section className="tasks-summary-grid">
        <div className="tasks-summary-card summary-total">
          <span>
            <ListFilter size={19} />
          </span>
          <div>
            <p>Total tasks</p>
            <strong>{counts.all}</strong>
          </div>
        </div>

        <div className="tasks-summary-card summary-pending">
          <span>
            <Clock3 size={19} />
          </span>
          <div>
            <p>In progress</p>
            <strong>{counts.pending}</strong>
          </div>
        </div>

        <div className="tasks-summary-card summary-completed">
          <span>
            <CheckCircle2 size={19} />
          </span>
          <div>
            <p>Completed</p>
            <strong>{counts.completed}</strong>
          </div>
        </div>

        <div className="tasks-summary-card summary-overdue">
          <span>
            <ArrowDownWideNarrow size={19} />
          </span>
          <div>
            <p>Overdue</p>
            <strong>{counts.overdue}</strong>
          </div>
        </div>
      </section>

      <section className="tasks-workspace">
        <div className="tasks-toolbar">
          <div>
            <h2>Your task list</h2>
            <p>Everything you need to get done.</p>
          </div>

          <div className="tasks-toolbar-controls">
            <label className="tasks-search pl-11">
              <Search size={18} />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
                aria-label="Search tasks"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </label>

            <label className="tasks-priority-select">
              <SlidersHorizontal size={17} />

              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
                aria-label="Filter by priority"
              >
                <option value="All">All priorities</option>
                <option value="High">High priority</option>
                <option value="Medium">Medium priority</option>
                <option value="Low">Low priority</option>
              </select>
            </label>
          </div>
        </div>

        <div className="tasks-filter-row">
          {allowedFilters.map((item) => {
            const count = {
              All: counts.all,
              "In Progress": counts.pending,
              Completed: counts.completed,
              Overdue: counts.overdue,
            }[item];

            return (
              <button
                type="button"
                key={item}
                onClick={() => changeFilter(item)}
                className={`tasks-filter-button ${
                  filter === item ? "active" : ""
                }`}
              >
                {item}
                <span>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="tasks-list-heading">
          <span>Task details</span>
          <span>Due date</span>
          <span>Actions</span>
        </div>

        <div className="tasks-list">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onEdit={openEditTask}
                onDelete={removeTask}
              />
            ))
          ) : (
            <div className="tasks-empty-state">
              <div>
                <CheckCircle2 size={28} />
              </div>

              <h3>No tasks found</h3>

              <p>
                {tasks.length === 0
                  ? "Create your first task to start organising your work."
                  : "Try changing your filters or search for something else."}
              </p>

              {tasks.length === 0 && (
                <button
                  type="button"
                  onClick={openNewTask}
                  className="task-submit-button"
                >
                  <Plus size={17} />
                  Create your first task
                </button>
              )}
            </div>
          )}
        </div>

        <div className="tasks-list-footer">
          <span>
            Showing {filteredTasks.length} of {tasks.length} tasks
          </span>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setPriorityFilter("All");
              changeFilter("All");
            }}
          >
            Clear filters
          </button>
        </div>
      </section>

      {showForm && (
        <TaskForm
          initialTask={editingTask}
          projects={projects || []}
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
          onSave={saveTask}
        />
      )}

      <style>{`
        .tasks-page {
          font-size: 15px;
        }

        .tasks-heading h1 {
          font-size: clamp(1.9rem, 3vw, 2.35rem);
          font-weight: 750;
          letter-spacing: -0.045em;
        }

        .tasks-eyebrow {
          font-size: 12px;
          font-weight: 750;
          letter-spacing: 0.12em;
        }

        .tasks-subtitle {
          font-size: 15px;
          line-height: 1.7;
        }

        .tasks-summary-card {
          min-height: 112px;
        }

        .tasks-summary-card p {
          font-size: 14px;
          font-weight: 600;
        }

        .tasks-summary-card strong {
          font-size: 27px;
          font-weight: 750;
        }

        .tasks-toolbar h2 {
          font-size: 19px;
          font-weight: 750;
        }

        .tasks-toolbar p {
          font-size: 14px;
        }

        .tasks-search input,
        .tasks-priority-select select {
          font-size: 14px;
          padding-left: 11px;
        }

        .tasks-filter-button {
          font-size: 14px;
          font-weight: 650;
          padding: 10px 14px;
        }

        .tasks-filter-button span {
          font-size: 12px;
        }

        .tasks-list-heading {
          font-size: 12px;
          font-weight: 750;
          letter-spacing: 0.06em;
        }

        .task-workspace-card {
          gap: 16px;
          padding: 19px 20px;
          transition:
            transform 180ms ease,
            box-shadow 180ms ease,
            border-color 180ms ease;
        }

        .task-workspace-card:hover {
          transform: translateY(-2px);
        }

        .task-card-title-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .task-card-main h3 {
          font-size: 16px;
          line-height: 1.5;
          font-weight: 700;
          letter-spacing: -0.015em;
        }

        .task-card-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 8px;
          font-size: 13px;
        }

        .task-project-name {
          font-weight: 600;
        }

        .task-priority {
          font-size: 12px;
          font-weight: 700;
        }

        .task-due-date {
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
        }

        .task-completed-label {
          font-size: 11px;
          font-weight: 700;
        }

        .task-card-actions button {
          width: 36px;
          height: 36px;
          transition:
            background 160ms ease,
            color 160ms ease,
            transform 160ms ease;
        }

        .task-card-actions button:hover {
          transform: translateY(-1px);
        }

        .tasks-list-footer {
          font-size: 13px;
        }

        .tasks-empty-state h3 {
          font-size: 19px;
          font-weight: 750;
        }

        .tasks-empty-state p {
          font-size: 14px;
          line-height: 1.7;
        }

        .task-form-heading h2 {
          font-size: 23px;
          font-weight: 750;
        }

        .task-form-heading p {
          font-size: 14px;
          line-height: 1.6;
        }

        .task-form-field > span {
          font-size: 14px;
          font-weight: 700;
        }

        .task-form-field input,
        .task-form-field select {
          min-height: 46px;
          font-size: 14px;
        }

        .task-form-field small {
          display: block;
          margin-top: 7px;
          font-size: 12px;
          line-height: 1.5;
          opacity: 0.7;
        }

        .task-submit-button,
        .task-secondary-button {
          font-size: 14px;
          font-weight: 650;
        }

        @media (max-width: 700px) {
          .tasks-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 18px;
          }

          .tasks-heading > button {
            width: 100%;
            justify-content: center;
          }

          .tasks-toolbar {
            align-items: stretch;
            flex-direction: column;
            gap: 16px;
          }

          .tasks-toolbar-controls {
            width: 100%;
            flex-direction: column;
          }

          .tasks-search,
          .tasks-priority-select {
            width: 100%;
          }

          .task-workspace-card {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr);
            gap: 12px;
            padding: 16px;
          }

          .task-card-main {
            min-width: 0;
          }

          .task-due-date {
            grid-column: 2;
            white-space: normal;
          }

          .task-card-actions {
            grid-column: 2;
            display: flex;
            justify-content: flex-end;
          }

          .tasks-list-heading {
            display: none;
          }

          .tasks-filter-row {
            overflow-x: auto;
            padding-bottom: 5px;
          }

          .tasks-filter-button {
            flex-shrink: 0;
          }
        }

        @media (max-width: 420px) {
          .tasks-summary-card {
            min-height: 100px;
            padding: 13px;
          }

          .tasks-summary-card strong {
            font-size: 24px;
          }

          .tasks-heading h1 {
            font-size: 29px;
          }

          .task-form-modal {
            width: calc(100% - 24px);
            max-height: 90vh;
            overflow-y: auto;
          }
        }

        html[data-theme="dark"] .task-form-field small {
          color: #aab7ca;
        }

        html[data-theme="dark"] .task-card-main h3 {
          color: #e8edf6;
        }

        html[data-theme="dark"] .task-project-name {
          color: #b6c4d8;
        }

        html[data-theme="dark"] .task-workspace-card:hover {
          border-color: rgba(120, 155, 210, 0.35);
        }
      `}</style>
    </div>
  );
}
