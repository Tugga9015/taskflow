import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  BriefcaseBusiness,
  Palette,
  Bell,
  ShieldCheck,
  Save,
  Check,
  Monitor,
  Sun,
  Moon,
  BellRing,
  AlertCircle,
} from "lucide-react";

const defaultProfile = {
  name: "TaskFlow User",
  email: "",
  workspace: "Personal Workspace",
  appearance: "Light",
  reminders: true,
  weeklySummary: false,
};

function getProfile() {
  try {
    const saved = localStorage.getItem("taskflow-profile");

    return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

function applyTheme(appearance) {
  const root = document.documentElement;

  if (appearance === "System") {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;

    root.dataset.theme = prefersDark ? "dark" : "light";
  } else {
    root.dataset.theme = appearance.toLowerCase();
  }
}

function getNotificationPermission() {
  if (!("Notification" in window)) {
    return "unsupported";
  }

  return Notification.permission;
}

export default function Account() {
  const [profile, setProfile] = useState(getProfile);
  const [saved, setSaved] = useState(false);
  const [permission, setPermission] = useState(getNotificationPermission);
  const [permissionMessage, setPermissionMessage] = useState("");

  useEffect(() => {
    applyTheme(profile.appearance);

    if (profile.appearance !== "System") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = () => applyTheme("System");

    media.addEventListener("change", handleChange);

    return () => media.removeEventListener("change", handleChange);
  }, [profile.appearance]);

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "TF";

  function updateProfile(field, value) {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
  }

  function saveProfile(event) {
    event.preventDefault();

    try {
      localStorage.setItem("taskflow-profile", JSON.stringify(profile));

      window.dispatchEvent(new Event("taskflow-profile-updated"));

      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  async function enableNotifications() {
    setPermissionMessage("");

    if (!("Notification" in window)) {
      setPermission("unsupported");
      setPermissionMessage(
        "This browser does not support desktop notifications.",
      );
      return;
    }

    if (Notification.permission === "granted") {
      setPermission("granted");
      setPermissionMessage("Browser notifications are already enabled.");
      window.dispatchEvent(new Event("taskflow-profile-updated"));
      return;
    }

    if (Notification.permission === "denied") {
      setPermission("denied");
      setPermissionMessage(
        "Notifications are blocked by your browser. Change the notification permission for this site in your browser settings.",
      );
      return;
    }

    try {
      const result = await Notification.requestPermission();

      setPermission(result);

      if (result === "granted") {
        setPermissionMessage(
          "Notifications enabled. TaskFlow can now remind you about upcoming tasks while it is open.",
        );

        window.dispatchEvent(new Event("taskflow-profile-updated"));
      } else if (result === "denied") {
        setPermissionMessage(
          "Permission was denied. You can change this later in your browser settings.",
        );
      } else {
        setPermissionMessage("Notification permission was not granted.");
      }
    } catch {
      setPermissionMessage(
        "Could not request notification permission. Please check your browser settings.",
      );
    }
  }

  const permissionLabel =
    {
      granted: "Browser notifications enabled",
      denied: "Browser notifications blocked",
      default: "Browser permission not granted",
      unsupported: "Notifications not supported",
    }[permission] || "Checking notification permission";

  return (
    <div className="account-page">
      <header className="account-heading">
        <div>
          <p className="account-eyebrow">ACCOUNT CENTRE</p>
          <h1>My account</h1>
          <p className="account-subtitle">
            Manage your profile, workspace and personal preferences.
          </p>
        </div>
      </header>

      <section className="account-identity">
        <div className="account-avatar">{initials}</div>

        <div className="account-identity-details">
          <span className="account-overline">PERSONAL PROFILE</span>
          <h2>{profile.name || "Your name"}</h2>
          <p>{profile.email || "No email address added"}</p>
        </div>

        <div className="account-status">
          <span className="account-status-dot" />
          Personal workspace
        </div>
      </section>

      <form onSubmit={saveProfile} className="account-layout">
        <div className="account-main-column">
          <section className="account-panel">
            <div className="account-panel-heading">
              <div className="account-panel-icon">
                <UserRound size={19} />
              </div>

              <div>
                <h3>Personal information</h3>
                <p>Update the information displayed on your profile.</p>
              </div>
            </div>

            <div className="account-fields">
              <label className="account-field">
                <span>Display name</span>
                <div className="account-input-wrap">
                  <UserRound size={17} />
                  <input
                    value={profile.name}
                    onChange={(event) =>
                      updateProfile("name", event.target.value)
                    }
                    placeholder="Your name"
                    required
                  />
                </div>
              </label>

              <label className="account-field">
                <span>Email address</span>
                <div className="account-input-wrap">
                  <Mail size={17} />
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(event) =>
                      updateProfile("email", event.target.value)
                    }
                    placeholder="name@example.com"
                  />
                </div>
              </label>
            </div>
          </section>

          <section className="account-panel">
            <div className="account-panel-heading">
              <div className="account-panel-icon">
                <BriefcaseBusiness size={19} />
              </div>

              <div>
                <h3>Workspace</h3>
                <p>Customise the name of your personal workspace.</p>
              </div>
            </div>

            <label className="account-field">
              <span>Workspace name</span>
              <div className="account-input-wrap">
                <BriefcaseBusiness size={17} />
                <input
                  value={profile.workspace}
                  onChange={(event) =>
                    updateProfile("workspace", event.target.value)
                  }
                  placeholder="Personal Workspace"
                />
              </div>
            </label>
          </section>

          <section className="account-panel">
            <div className="account-panel-heading">
              <div className="account-panel-icon">
                <Bell size={19} />
              </div>

              <div>
                <h3>Notification preferences</h3>
                <p>Control how TaskFlow reminds you about your work.</p>
              </div>
            </div>

            <PreferenceRow
              title="Task reminders"
              description="Receive browser notifications for tasks due today or tomorrow."
              checked={profile.reminders}
              onChange={(value) => updateProfile("reminders", value)}
            />

            <div className="account-separator" />

            <PreferenceRow
              title="Weekly summary"
              description="Preference for a weekly overview of your activity."
              checked={profile.weeklySummary}
              onChange={(value) => updateProfile("weeklySummary", value)}
            />

            <div className="account-notification-status">
              <div className="account-notification-status-icon">
                {permission === "granted" ? (
                  <BellRing size={17} />
                ) : (
                  <AlertCircle size={17} />
                )}
              </div>

              <div className="account-notification-status-copy">
                <strong>{permissionLabel}</strong>
                <p>
                  {permission === "granted"
                    ? "TaskFlow has permission to show reminders."
                    : permission === "denied"
                      ? "Allow notifications for this site in your browser settings."
                      : permission === "unsupported"
                        ? "Try a browser that supports notifications."
                        : "Allow browser notifications to receive task reminders."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={enableNotifications}
              disabled={
                permission === "granted" || permission === "unsupported"
              }
              className="account-notification-button"
            >
              <BellRing size={16} />
              {permission === "granted"
                ? "Notifications enabled"
                : permission === "denied"
                  ? "Permission blocked"
                  : "Enable browser notifications"}
            </button>

            {permissionMessage && (
              <p className="account-notification-message" role="status">
                {permissionMessage}
              </p>
            )}
          </section>
        </div>

        <aside className="account-side-column">
          <section className="account-panel">
            <div className="account-panel-heading">
              <div className="account-panel-icon">
                <Palette size={19} />
              </div>

              <div>
                <h3>Appearance</h3>
                <p>Choose how TaskFlow looks on this device.</p>
              </div>
            </div>

            <div className="appearance-options">
              {[
                { name: "Light", icon: Sun, description: "Bright and clear" },
                { name: "Dark", icon: Moon, description: "Easy on the eyes" },
                {
                  name: "System",
                  icon: Monitor,
                  description: "Follow device settings",
                },
              ].map(({ name, icon: Icon, description }) => (
                <button
                  type="button"
                  key={name}
                  onClick={() => updateProfile("appearance", name)}
                  className={`appearance-option ${
                    profile.appearance === name ? "selected" : ""
                  }`}
                  aria-pressed={profile.appearance === name}
                >
                  <span className="appearance-icon">
                    <Icon size={18} />
                  </span>

                  <span className="appearance-copy">
                    <strong>{name}</strong>
                    <small>{description}</small>
                  </span>

                  <span className="appearance-radio">
                    {profile.appearance === name && <Check size={12} />}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="account-panel account-security">
            <div className="account-panel-heading">
              <div className="account-panel-icon">
                <ShieldCheck size={19} />
              </div>

              <div>
                <h3>Account information</h3>
                <p>About your current TaskFlow setup.</p>
              </div>
            </div>

            <div className="account-info-row">
              <span>Account type</span>
              <strong>Local profile</strong>
            </div>

            <div className="account-info-row">
              <span>Data storage</span>
              <strong>This device</strong>
            </div>

            <div className="account-info-note">
              Your profile is currently stored in this browser. Online accounts
              and synchronisation will require a backend.
            </div>
          </section>
        </aside>

        <div className="account-save-bar">
          <div>
            <p className="account-save-title">
              {saved ? "Your changes are saved" : "Profile settings"}
            </p>
            <p className="account-save-description">
              {saved
                ? "Your updated preferences have been stored on this device."
                : "Remember to save your changes before leaving."}
            </p>
          </div>

          <button className="account-save-button" type="submit">
            {saved ? <Check size={17} /> : <Save size={17} />}
            {saved ? "Saved" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

function PreferenceRow({ title, description, checked, onChange }) {
  return (
    <div className="account-preference-row">
      <div>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`account-switch ${checked ? "active" : ""}`}
      >
        <span />
      </button>
    </div>
  );
}
