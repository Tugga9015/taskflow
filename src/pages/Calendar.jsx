import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Check,
  Circle,
  Clock3,
  X,
  ArrowUpRight,
  ListTodo,
} from "lucide-react";
import { useTasks } from "../context/TaskContext";

const today = new Date();
today.setHours(0, 0, 0, 0);

const dateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDate = (value) => {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const formatDate = (date) =>
  date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

const priorityClass = (priority) => {
  const value = priority?.toLowerCase();
  if (value === "high") return "calendar-priority-high";
  if (value === "medium") return "calendar-priority-medium";
  return "calendar-priority-low";
};

function TaskModal({ selectedDate, projects, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState(dateKey(selectedDate));

  const submit = (event) => {
    event.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      project: project || "Personal",
      priority,
      dueDate,
    });

    onClose();
  };

  return (
    <div className="calendar-modal-backdrop" onMouseDown={onClose}>
      <form
        className="calendar-modal"
        onSubmit={submit}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="calendar-modal-header">
          <div>
            <span className="calendar-eyebrow">NEW TASK</span>
            <h2>Create a task</h2>
            <p>Add a task to your calendar.</p>
          </div>

          <button
            type="button"
            className="calendar-icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="calendar-form-field">
          <label htmlFor="calendar-task-title">Task title</label>
          <input
            id="calendar-task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to be done?"
            autoFocus
            required
          />
        </div>

        <div className="calendar-form-field">
          <label htmlFor="calendar-task-project">Project</label>
          <select
            id="calendar-task-project"
            value={project}
            onChange={(event) => setProject(event.target.value)}
          >
            <option value="">Personal / No project</option>
            {projects.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-form-row">
          <div className="calendar-form-field">
            <label htmlFor="calendar-task-priority">Priority</label>
            <select
              id="calendar-task-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          <div className="calendar-form-field">
            <label htmlFor="calendar-task-date">Due date</label>
            <input
              id="calendar-task-date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="calendar-modal-actions">
          <button
            type="button"
            className="calendar-cancel-button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="dashboard-primary-button">
            Create task
          </button>
        </div>
      </form>
    </div>
  );
}

function CalendarTask({ task, onToggle }) {
  const completed = Boolean(task.completed);

  return (
    <div className={`calendar-task-item ${completed ? "is-completed" : ""}`}>
      <button
        type="button"
        className={`calendar-task-check ${completed ? "checked" : ""}`}
        onClick={() => onToggle(task.id)}
        aria-label={completed ? "Mark as incomplete" : "Mark as completed"}
      >
        {completed ? <Check size={14} /> : <Circle size={15} />}
      </button>

      <div className="calendar-task-content">
        <p className="calendar-task-title">{task.title}</p>

        <div className="calendar-task-information">
          <span className={`calendar-priority ${priorityClass(task.priority)}`}>
            {task.priority || "Low"} priority
          </span>
          <span>{task.project || "Personal"}</span>
        </div>
      </div>

      <Link
        to="/tasks"
        className="calendar-task-open"
        aria-label="Open task management"
        title="Open task management"
      >
        <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}

export default function Calendar() {
  const { tasks, projects, addTask, toggleTask } = useTasks();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(today);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const startDate = new Date(year, month, 1 - mondayOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);
      return date;
    });
  }, [currentMonth]);

  const tasksByDate = useMemo(() => {
    const grouped = {};

    tasks.forEach((task) => {
      if (!task.dueDate) return;
      if (!grouped[task.dueDate]) grouped[task.dueDate] = [];
      grouped[task.dueDate].push(task);
    });

    return grouped;
  }, [tasks]);

  const selectedTasks = tasksByDate[dateKey(selectedDate)] || [];

  const visibleSelectedTasks = selectedTasks.filter((task) => {
    if (statusFilter === "Completed") return task.completed;
    if (statusFilter === "Upcoming") return !task.completed;
    return true;
  });

  const monthTasks = tasks.filter((task) => {
    const date = parseDate(task.dueDate);
    return (
      date &&
      date.getFullYear() === currentMonth.getFullYear() &&
      date.getMonth() === currentMonth.getMonth()
    );
  });

  const completedCount = monthTasks.filter((task) => task.completed).length;
  const pendingCount = monthTasks.length - completedCount;

  const goToPreviousMonth = () => {
    const next = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() - 1,
      1,
    );
    setCurrentMonth(next);
    setSelectedDate(next);
  };

  const goToNextMonth = () => {
    const next = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      1,
    );
    setCurrentMonth(next);
    setSelectedDate(next);
  };

  const goToToday = () => {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(today);
  };

  return (
    <main className="calendar-page">
      <style>{`
        .calendar-page {
          --cal-bg: #ffffff;
          --cal-soft: #f7f9fc;
          --cal-border: #e5eaf1;
          --cal-text: #172337;
          --cal-muted: #718096;
          --cal-accent: #315fbd;
          --cal-accent-soft: #edf3fc;
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
          padding: 8px 0 40px;
          color: var(--cal-text);
        }

        html[data-theme="dark"] .calendar-page {
          --cal-bg: #182437;
          --cal-soft: #202f44;
          --cal-border: #2b3a50;
          --cal-text: #e6edf7;
          --cal-muted: #9baabd;
          --cal-accent: #8bb4ff;
          --cal-accent-soft: #203a60;
        }

        .calendar-page-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 26px;
        }

        .calendar-eyebrow {
          display: block;
          margin-bottom: 8px;
          color: var(--cal-accent);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .calendar-page-header h1 {
          margin: 0;
          color: var(--cal-text);
          font-size: clamp(28px, 4vw, 36px);
          font-weight: 750;
          letter-spacing: -1.2px;
        }

        .calendar-page-header p {
          margin: 8px 0 0;
          color: var(--cal-muted);
          font-size: 14px;
        }

        .calendar-summary {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 22px;
        }

        .calendar-summary-card {
          display: flex;
          align-items: center;
          gap: 15px;
          min-width: 0;
          min-height: 110px;
          padding: 20px;
          border: 1px solid var(--cal-border);
          border-radius: 19px;
          background: var(--cal-bg);
          box-shadow: 0 5px 20px rgba(20, 40, 70, .035);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .calendar-summary-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 26px rgba(20, 40, 70, .075);
        }

        .calendar-summary-icon {
          display: grid;
          width: 47px;
          height: 47px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 15px;
          color: var(--cal-accent);
          background: var(--cal-accent-soft);
        }

        .calendar-summary-card:nth-child(2) .calendar-summary-icon {
          color: #bd8735;
          background: #fff5e5;
        }

        .calendar-summary-card:nth-child(3) .calendar-summary-icon {
          color: #25966a;
          background: #e8f7ef;
        }

        html[data-theme="dark"] .calendar-summary-card:nth-child(2) .calendar-summary-icon {
          color: #e7bd72;
          background: #42351f;
        }

        html[data-theme="dark"] .calendar-summary-card:nth-child(3) .calendar-summary-icon {
          color: #76d5a8;
          background: #1e3c35;
        }

        .calendar-summary-card strong {
          display: block;
          color: var(--cal-text);
          font-size: 25px;
          line-height: 1.2;
          font-weight: 750;
        }

        .calendar-summary-card span {
          display: block;
          margin-top: 5px;
          color: var(--cal-muted);
          font-size: 12px;
        }

        .calendar-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.65fr) minmax(290px, .85fr);
          align-items: start;
          gap: 20px;
        }

        .calendar-main-card,
        .calendar-agenda-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid var(--cal-border);
          border-radius: 22px;
          background: var(--cal-bg);
          box-shadow: 0 6px 24px rgba(20, 40, 70, .04);
        }

        .calendar-main-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 22px;
          border-bottom: 1px solid var(--cal-border);
        }

        .calendar-month-title {
          margin: 0;
          color: var(--cal-text);
          font-size: 21px;
          font-weight: 750;
          letter-spacing: -.5px;
        }

        .calendar-navigation {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .calendar-icon-button,
        .calendar-today-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--cal-border);
          border-radius: 10px;
          color: var(--cal-text);
          background: var(--cal-bg);
          cursor: pointer;
          transition: .2s ease;
        }

        .calendar-icon-button {
          width: 37px;
          height: 37px;
        }

        .calendar-today-button {
          min-height: 37px;
          padding: 0 13px;
          font-size: 12px;
          font-weight: 700;
        }

        .calendar-icon-button:hover,
        .calendar-today-button:hover {
          border-color: var(--cal-accent);
          color: var(--cal-accent);
          background: var(--cal-accent-soft);
        }

        .calendar-weekdays,
        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
        }

        .calendar-weekdays {
          padding: 15px 12px 9px;
        }

        .calendar-weekdays span {
          text-align: center;
          color: var(--cal-muted);
          font-size: 11px;
          font-weight: 750;
          text-transform: uppercase;
          letter-spacing: .5px;
        }

        .calendar-grid {
          padding: 0 12px 16px;
        }

        .calendar-day {
          display: flex;
          min-width: 0;
          min-height: 95px;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 9px 3px 7px;
          border: 1px solid transparent;
          border-radius: 13px;
          color: var(--cal-text);
          background: transparent;
          cursor: pointer;
          transition: .18s ease;
        }

        .calendar-day:hover {
          border-color: var(--cal-border);
          background: var(--cal-soft);
        }

        .calendar-day.outside-month {
          color: var(--cal-muted);
          opacity: .4;
        }

        .calendar-day.selected {
          border-color: var(--cal-accent);
          background: var(--cal-accent-soft);
        }

        .calendar-day.today .calendar-day-number {
          color: #fff;
          background: #315fbd;
        }

        .calendar-day-number {
          display: grid;
          width: 30px;
          height: 30px;
          place-items: center;
          border-radius: 50%;
          font-size: 13px;
          font-weight: 700;
        }

        .calendar-day.selected:not(.today) .calendar-day-number {
          color: var(--cal-accent);
          background: var(--cal-bg);
        }

        .calendar-day-markers {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 4px;
          max-width: 100%;
        }

        .calendar-day-marker {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #3976bd;
        }

        .calendar-day-marker.completed {
          background: #25966a;
        }

        .calendar-day-marker.overdue {
          background: #dc6868;
        }

        .calendar-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          padding: 15px 22px 19px;
          border-top: 1px solid var(--cal-border);
        }

        .calendar-legend span {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: var(--cal-muted);
          font-size: 11px;
        }

        .calendar-legend i {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #3976bd;
        }

        .calendar-legend .legend-completed {
          background: #25966a;
        }

        .calendar-legend .legend-overdue {
          background: #dc6868;
        }

        .calendar-agenda-card {
          padding: 21px;
        }

        .calendar-agenda-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .calendar-agenda-header h2 {
          margin: 0;
          color: var(--cal-text);
          font-size: 19px;
          font-weight: 750;
        }

        .calendar-agenda-header p {
          margin: 6px 0 0;
          color: var(--cal-muted);
          font-size: 12px;
        }

        .calendar-agenda-count {
          display: grid;
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
          color: var(--cal-accent);
          background: var(--cal-accent-soft);
          font-size: 14px;
          font-weight: 750;
        }

        .calendar-agenda-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-bottom: 16px;
        }

        .calendar-filter-button {
          padding: 8px 12px;
          border: 1px solid var(--cal-border);
          border-radius: 9px;
          color: var(--cal-muted);
          background: var(--cal-bg);
          font-size: 11px;
          font-weight: 650;
          cursor: pointer;
          transition: .2s ease;
        }

        .calendar-filter-button.active {
          border-color: var(--cal-accent);
          color: var(--cal-accent);
          background: var(--cal-accent-soft);
        }

        .calendar-task-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .calendar-task-item {
          display: flex;
          align-items: center;
          gap: 11px;
          min-height: 72px;
          padding: 13px;
          border: 1px solid var(--cal-border);
          border-radius: 15px;
          background: var(--cal-soft);
          transition: .2s ease;
        }

        .calendar-task-item:hover {
          border-color: var(--cal-accent);
          transform: translateY(-2px);
        }

        .calendar-task-check {
          display: grid;
          width: 28px;
          height: 28px;
          flex-shrink: 0;
          place-items: center;
          border: 1.5px solid #aebccc;
          border-radius: 9px;
          color: var(--cal-muted);
          background: transparent;
          cursor: pointer;
        }

        .calendar-task-check.checked {
          border-color: #25966a;
          color: #fff;
          background: #25966a;
        }

        .calendar-task-content {
          min-width: 0;
          flex: 1;
        }

        .calendar-task-title {
          overflow: hidden;
          margin: 0;
          color: var(--cal-text);
          font-size: 13px;
          font-weight: 700;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .calendar-task-item.is-completed .calendar-task-title {
          color: var(--cal-muted);
          text-decoration: line-through;
        }

        .calendar-task-information {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 7px;
          color: var(--cal-muted);
          font-size: 10px;
        }

        .calendar-priority {
          font-weight: 750;
        }

        .calendar-priority-high {
          color: #d45e5e;
        }

        .calendar-priority-medium {
          color: #bd8735;
        }

        .calendar-priority-low {
          color: #25966a;
        }

        .calendar-task-open {
          display: grid;
          width: 30px;
          height: 30px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 9px;
          color: var(--cal-muted);
          transition: .2s ease;
        }

        .calendar-task-open:hover {
          color: var(--cal-accent);
          background: var(--cal-accent-soft);
        }

        .calendar-empty {
          display: flex;
          min-height: 190px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 20px;
          text-align: center;
        }

        .calendar-empty-icon {
          display: grid;
          width: 48px;
          height: 48px;
          place-items: center;
          margin-bottom: 13px;
          border-radius: 15px;
          color: var(--cal-accent);
          background: var(--cal-accent-soft);
        }

        .calendar-empty h3 {
          margin: 0;
          color: var(--cal-text);
          font-size: 15px;
          font-weight: 750;
        }

        .calendar-empty p {
          margin: 7px 0 14px;
          color: var(--cal-muted);
          font-size: 12px;
        }

        .calendar-empty button {
          border: 0;
          color: var(--cal-accent);
          background: transparent;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
        }

        .calendar-modal-backdrop {
          position: fixed;
          z-index: 100;
          inset: 0;
          display: grid;
          place-items: center;
          padding: 18px;
          background: rgba(13, 25, 43, .55);
          backdrop-filter: blur(6px);
        }

        .calendar-modal {
          width: 100%;
          max-width: 470px;
          padding: 26px;
          border: 1px solid var(--cal-border);
          border-radius: 22px;
          background: var(--cal-bg);
          box-shadow: 0 24px 70px rgba(0, 0, 0, .2);
          color: var(--cal-text);
        }

        .calendar-modal-header {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 23px;
        }

        .calendar-modal-header h2 {
          margin: 0;
          color: var(--cal-text);
          font-size: 22px;
          font-weight: 750;
        }

        .calendar-modal-header p {
          margin: 6px 0 0;
          color: var(--cal-muted);
          font-size: 13px;
        }

        .calendar-form-field {
          display: flex;
          min-width: 0;
          flex: 1;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        .calendar-form-field label {
          color: var(--cal-text);
          font-size: 12px;
          font-weight: 700;
        }

        .calendar-form-field input,
        .calendar-form-field select {
          width: 100%;
          min-height: 45px;
          padding: 0 12px;
          border: 1px solid var(--cal-border);
          border-radius: 11px;
          outline: none;
          color: var(--cal-text);
          background: var(--cal-soft);
          font: inherit;
          font-size: 13px;
          color-scheme: light;
        }

        html[data-theme="dark"] .calendar-form-field input,
        html[data-theme="dark"] .calendar-form-field select {
          color-scheme: dark;
        }

        .calendar-form-field input:focus,
        .calendar-form-field select:focus {
          border-color: var(--cal-accent);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, .1);
        }

        .calendar-form-row {
          display: flex;
          gap: 12px;
        }

        .calendar-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 8px;
        }

        .calendar-cancel-button {
          min-height: 43px;
          padding: 0 16px;
          border: 1px solid var(--cal-border);
          border-radius: 10px;
          color: var(--cal-text);
          background: var(--cal-soft);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .calendar-modal-actions .dashboard-primary-button {
          min-height: 43px;
          padding: 0 18px;
        }

        .calendar-page button:focus-visible,
        .calendar-page a:focus-visible {
          outline: 3px solid rgba(59, 130, 246, .35);
          outline-offset: 3px;
        }

        @media (max-width: 1050px) {
          .calendar-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .calendar-page-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .calendar-page-header > .dashboard-primary-button {
            width: 100%;
            justify-content: center;
          }

          .calendar-summary {
            gap: 9px;
          }

          .calendar-summary-card {
            align-items: flex-start;
            flex-direction: column;
            gap: 10px;
            min-height: 110px;
            padding: 13px;
            border-radius: 15px;
          }

          .calendar-summary-icon {
            width: 36px;
            height: 36px;
            border-radius: 11px;
          }

          .calendar-summary-card strong {
            font-size: 20px;
          }

          .calendar-summary-card span {
            font-size: 10px;
          }

          .calendar-main-toolbar {
            padding: 16px 13px;
          }

          .calendar-month-title {
            font-size: 17px;
          }

          .calendar-weekdays {
            padding-right: 5px;
            padding-left: 5px;
          }

          .calendar-grid {
            padding-right: 5px;
            padding-left: 5px;
          }

          .calendar-day {
            min-height: 72px;
            gap: 5px;
            padding: 6px 1px;
            border-radius: 9px;
          }

          .calendar-day-number {
            width: 25px;
            height: 25px;
            font-size: 11px;
          }

          .calendar-weekdays span {
            font-size: 9px;
          }

          .calendar-legend {
            gap: 10px;
            padding-right: 13px;
            padding-left: 13px;
          }

          .calendar-legend span {
            font-size: 10px;
          }

          .calendar-agenda-card {
            padding: 16px;
          }

          .calendar-form-row {
            flex-direction: column;
            gap: 0;
          }

          .calendar-modal {
            padding: 20px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .calendar-page *,
          .calendar-page *::before,
          .calendar-page *::after {
            transition-duration: .01ms !important;
            animation-duration: .01ms !important;
          }
        }
      `}</style>

      <header className="calendar-page-header">
        <div>
          <span className="calendar-eyebrow">YOUR SCHEDULE</span>
          <h1>Calendar</h1>
          <p>Keep track of deadlines and stay on top of your plans.</p>
        </div>

        <button
          className="dashboard-primary-button"
          onClick={() => setShowModal(true)}
        >
          <Plus size={17} />
          New task
        </button>
      </header>

      <section className="calendar-summary">
        <div className="calendar-summary-card">
          <div className="calendar-summary-icon">
            <CalendarDays size={20} />
          </div>
          <div>
            <strong>{monthTasks.length}</strong>
            <span>Tasks this month</span>
          </div>
        </div>

        <div className="calendar-summary-card">
          <div className="calendar-summary-icon">
            <Clock3 size={20} />
          </div>
          <div>
            <strong>{pendingCount}</strong>
            <span>Pending this month</span>
          </div>
        </div>

        <div className="calendar-summary-card">
          <div className="calendar-summary-icon">
            <Check size={20} />
          </div>
          <div>
            <strong>{completedCount}</strong>
            <span>Completed this month</span>
          </div>
        </div>
      </section>

      <section className="calendar-layout">
        <div className="calendar-main-card">
          <div className="calendar-main-toolbar">
            <h2 className="calendar-month-title">{monthLabel}</h2>

            <div className="calendar-navigation">
              <button className="calendar-today-button" onClick={goToToday}>
                Today
              </button>

              <button
                className="calendar-icon-button"
                onClick={goToPreviousMonth}
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                className="calendar-icon-button"
                onClick={goToNextMonth}
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="calendar-weekdays">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {calendarDays.map((date) => {
              const key = dateKey(date);
              const dayTasks = tasksByDate[key] || [];
              const isToday = key === dateKey(today);
              const isSelected = key === dateKey(selectedDate);
              const isCurrentMonth =
                date.getMonth() === currentMonth.getMonth();

              return (
                <button
                  key={key}
                  className={[
                    "calendar-day",
                    isToday ? "today" : "",
                    isSelected ? "selected" : "",
                    !isCurrentMonth ? "outside-month" : "",
                  ].join(" ")}
                  onClick={() => setSelectedDate(date)}
                  aria-label={`${formatDate(date)}, ${dayTasks.length} tasks`}
                  aria-pressed={isSelected}
                >
                  <span className="calendar-day-number">{date.getDate()}</span>

                  <span className="calendar-day-markers">
                    {dayTasks.slice(0, 5).map((task) => {
                      const overdue =
                        !task.completed && parseDate(task.dueDate) < today;

                      return (
                        <i
                          key={task.id}
                          className={[
                            "calendar-day-marker",
                            task.completed ? "completed" : "",
                            overdue ? "overdue" : "",
                          ].join(" ")}
                        />
                      );
                    })}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="calendar-legend">
            <span>
              <i /> Upcoming
            </span>
            <span>
              <i className="legend-completed" /> Completed
            </span>
            <span>
              <i className="legend-overdue" /> Overdue
            </span>
          </div>
        </div>

        <aside className="calendar-agenda-card">
          <div className="calendar-agenda-header">
            <div>
              <h2>Daily agenda</h2>
              <p>{formatDate(selectedDate)}</p>
            </div>

            <span className="calendar-agenda-count">
              {selectedTasks.length}
            </span>
          </div>

          <div className="calendar-agenda-filters">
            {["All", "Upcoming", "Completed"].map((filter) => (
              <button
                key={filter}
                className={`calendar-filter-button ${
                  statusFilter === filter ? "active" : ""
                }`}
                onClick={() => setStatusFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {visibleSelectedTasks.length > 0 ? (
            <div className="calendar-task-list">
              {visibleSelectedTasks.map((task) => (
                <CalendarTask key={task.id} task={task} onToggle={toggleTask} />
              ))}
            </div>
          ) : (
            <div className="calendar-empty">
              <div className="calendar-empty-icon">
                <ListTodo size={21} />
              </div>

              <h3>
                {selectedTasks.length
                  ? "Nothing in this filter"
                  : "No tasks scheduled"}
              </h3>

              <p>
                {selectedTasks.length
                  ? "Try another filter to see your tasks."
                  : "You have no tasks assigned to this date."}
              </p>

              {!selectedTasks.length && (
                <button onClick={() => setShowModal(true)}>
                  + Add a task for this date
                </button>
              )}
            </div>
          )}
        </aside>
      </section>

      {showModal && (
        <TaskModal
          selectedDate={selectedDate}
          projects={projects || []}
          onClose={() => setShowModal(false)}
          onSave={addTask}
        />
      )}
    </main>
  );
}
