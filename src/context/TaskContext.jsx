import { createContext, useContext, useEffect, useState } from "react";

const TaskContext = createContext(null);

const starterTasks = [
  {
    id: 1,
    title: "Design the landing page",
    project: "Website Redesign",
    priority: "High",
    dueDate: "2026-12-20",
    completed: false,
  },
  {
    id: 2,
    title: "Review project requirements",
    project: "Mobile App",
    priority: "Medium",
    dueDate: "2026-12-19",
    completed: false,
  },
  {
    id: 3,
    title: "Create dashboard wireframes",
    project: "Website Redesign",
    priority: "Low",
    dueDate: "2026-12-15",
    completed: true,
  },
  {
    id: 4,
    title: "Prepare project documentation",
    project: "Portfolio",
    priority: "Medium",
    dueDate: "2026-12-22",
    completed: false,
  },
];

const REMINDER_LOG_KEY = "taskflow-reminder-log";
const PROFILE_KEY = "taskflow-profile";
const TASKS_KEY = "taskflow-tasks";
const PROJECTS_KEY = "taskflow-projects";

const projectColors = ["blue", "violet", "emerald", "amber", "rose", "cyan"];

function createProjectRecord(name, index = 0) {
  return {
    id: `project-${Date.now()}-${index}`,
    name,
    description: "",
    color: projectColors[index % projectColors.length],
    createdAt: new Date().toISOString(),
  };
}

function getInitialTasks() {
  try {
    const saved = localStorage.getItem(TASKS_KEY);
    return saved ? JSON.parse(saved) : starterTasks;
  } catch {
    return starterTasks;
  }
}

function getInitialProjects() {
  try {
    const saved = localStorage.getItem(PROJECTS_KEY);

    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Recover from invalid saved project data.
  }

  const tasks = getInitialTasks();
  const names = [
    ...new Set(tasks.map((task) => task.project?.trim()).filter(Boolean)),
  ];

  return names.map((name, index) => createProjectRecord(name, index));
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTomorrowString() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return getLocalDateString(tomorrow);
}

function getReminderPreferences() {
  try {
    const profile = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");

    return {
      reminders: profile.reminders !== false,
    };
  } catch {
    return { reminders: true };
  }
}

function getReminderLog() {
  try {
    return JSON.parse(localStorage.getItem(REMINDER_LOG_KEY) || "{}");
  } catch {
    return {};
  }
}

function checkTaskReminders(tasks) {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return;
  }

  const preferences = getReminderPreferences();

  if (!preferences.reminders) return;
  if (Notification.permission !== "granted") return;

  const today = getLocalDateString();
  const tomorrow = getTomorrowString();

  const reminderLog = getReminderLog();
  let logChanged = false;

  tasks.forEach((task) => {
    if (task.completed || !task.dueDate) return;

    if (task.dueDate !== today && task.dueDate !== tomorrow) {
      return;
    }

    const reminderKey = `${task.id}:${today}:${task.dueDate}`;

    if (reminderLog[reminderKey]) return;

    const isDueToday = task.dueDate === today;

    try {
      const notification = new Notification(
        isDueToday ? "Task due today" : "Upcoming task reminder",
        {
          body: isDueToday
            ? `"${task.title}" is due today.`
            : `"${task.title}" is due tomorrow.`,
          tag: `taskflow-${reminderKey}`,
          icon: "/favicon.ico",
        },
      );

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      reminderLog[reminderKey] = true;
      logChanged = true;
    } catch (error) {
      console.error("TaskFlow reminder could not be displayed:", error);
    }
  });

  if (logChanged) {
    try {
      localStorage.setItem(REMINDER_LOG_KEY, JSON.stringify(reminderLog));
    } catch (error) {
      console.error("Could not save reminder history:", error);
    }
  }
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(getInitialTasks);
  const [projects, setProjects] = useState(getInitialProjects);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Could not save tasks:", error);
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    } catch (error) {
      console.error("Could not save projects:", error);
    }
  }, [projects]);

  useEffect(() => {
    const runReminderCheck = () => checkTaskReminders(tasks);

    runReminderCheck();

    const intervalId = window.setInterval(runReminderCheck, 60 * 1000);

    window.addEventListener("taskflow-profile-updated", runReminderCheck);

    window.addEventListener("storage", runReminderCheck);

    return () => {
      window.clearInterval(intervalId);

      window.removeEventListener("taskflow-profile-updated", runReminderCheck);

      window.removeEventListener("storage", runReminderCheck);
    };
  }, [tasks]);

  function addTask(task) {
    setTasks((currentTasks) => [
      {
        ...task,
        id: Date.now(),
        completed: false,
      },
      ...currentTasks,
    ]);
  }

  function editTask(id, updates) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, ...updates } : task,
      ),
    );
  }

  function toggleTask(id) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function deleteTask(id) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
  }

  function addProject(project) {
    const name = project.name.trim();

    if (!name) return;

    const exists = projects.some(
      (item) => item.name.toLowerCase() === name.toLowerCase(),
    );

    if (exists) {
      throw new Error("A project with this name already exists.");
    }

    const newProject = {
      ...createProjectRecord(name, projects.length),
      ...project,
      id: `project-${Date.now()}`,
      name,
      createdAt: new Date().toISOString(),
    };

    setProjects((current) => [newProject, ...current]);

    return newProject;
  }

  function updateProject(id, updates) {
    const name = updates.name?.trim();

    if (name) {
      const duplicate = projects.some(
        (project) =>
          project.id !== id &&
          project.name.toLowerCase() === name.toLowerCase(),
      );

      if (duplicate) {
        throw new Error("Another project already uses this name.");
      }

      const previous = projects.find((project) => project.id === id);

      if (previous && previous.name !== name) {
        setTasks((currentTasks) =>
          currentTasks.map((task) =>
            task.project === previous.name ? { ...task, project: name } : task,
          ),
        );
      }
    }

    setProjects((current) =>
      current.map((project) =>
        project.id === id
          ? { ...project, ...updates, ...(name ? { name } : {}) }
          : project,
      ),
    );
  }

  function deleteProject(id) {
    const project = projects.find((item) => item.id === id);

    if (!project) return;

    // Keep tasks safe; simply remove their project assignment.
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.project === project.name ? { ...task, project: "" } : task,
      ),
    );

    setProjects((current) => current.filter((item) => item.id !== id));
  }

  return (
    <TaskContext.Provider
      value={{
        tasks,
        projects,
        addTask,
        editTask,
        toggleTask,
        deleteTask,
        addProject,
        updateProject,
        deleteProject,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTasks() {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error("useTasks must be used inside TaskProvider");
  }

  return context;
}
