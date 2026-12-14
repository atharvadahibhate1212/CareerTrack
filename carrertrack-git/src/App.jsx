
import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Command,
  Download,
  Filter,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
  GraduationCap,
  BookOpen,
  MoreHorizontal,
  ExternalLink,
  Pencil,
  Trash2,
  Clock,
  Video,
  MapPin,
  Phone,
  CheckCircle2,
  CalendarCheck,
  FileText,
} from "lucide-react";

import Auth from "./components/Auth";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Applications", icon: ClipboardList, count: true },
  { label: "Interviews", icon: CalendarDays },
  { label: "Preparation", icon: BookOpen },
  { label: "Skills", icon: GraduationCap },
];

const statusClass = (status = "") =>
  status.toLowerCase().replaceAll(" ", "-");

function normalizeApplication(application) {
  return {
    ...application,
    id: application._id || application.id,
    date: application.date
      ? String(application.date).slice(0, 10)
      : "",
    activity: application.activity || [],
  };
}

function normalizeInterview(interview) {
  return {
    ...interview,
    id: interview._id || interview.id,
    applicationId:
      interview.application?._id ||
      interview.application ||
      "",
    date: interview.date
      ? String(interview.date).slice(0, 10)
      : "",
  };
}

function formatDate(value) {
  if (!value) return "—";

  const dateOnly = String(value).slice(0, 10);
  const date = new Date(`${dateOnly}T12:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatInterviewDate(value) {
  if (!value) return "Date not set";

  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  if (!value) return "—";

  const [hours, minutes] = value.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

async function apiRequest(endpoint, token, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed (${response.status})`
    );
  }

  return data;
}

function MetricCard({ label, value, note, icon: Icon, trend }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon">
          <Icon size={17} strokeWidth={1.8} />
        </span>
      </div>

      <div className="metric-value">{value}</div>

      <div className="metric-note">
        <span className="trend">
          <ArrowUpRight size={14} /> {trend}
        </span>
        <span>{note}</span>
      </div>
    </article>
  );
}

// APPLICATION MODAL

function ApplicationModal({
  onClose,
  onSave,
  saving,
  initialApplication = null,
}) {
  const [form, setForm] = useState(() => ({
    company: initialApplication?.company || "",
    role: initialApplication?.role || "",
    type: initialApplication?.type || "Internship",
    location: initialApplication?.location || "",
    date:
      initialApplication?.date ||
      new Date().toISOString().slice(0, 10),
    status: initialApplication?.status || "Applied",
    source: initialApplication?.source || "",
  }));

  const [error, setError] = useState("");

  function update(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function submit(event) {
    event.preventDefault();

    if (!form.company.trim() || !form.role.trim()) {
      setError("Add a company name and role to continue.");
      return;
    }

    setError("");

    onSave({
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
    });
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">APPLICATION DETAILS</p>
            <h2 id="modal-title">
              {initialApplication
                ? "Edit application"
                : "Add an opportunity"}
            </h2>
            <p className="muted">
              Keep the important details in one place.
            </p>
          </div>

          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close dialog"
            disabled={saving}
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit} className="application-form">
          <label>
            Company name
            <input
              autoFocus
              value={form.company}
              onChange={(e) => update("company", e.target.value)}
              placeholder="e.g. Acme Technologies"
              required
            />
          </label>

          <label>
            Role / position
            <input
              value={form.role}
              onChange={(e) => update("role", e.target.value)}
              placeholder="e.g. Software Developer Intern"
              required
            />
          </label>

          <div className="form-grid">
            <label>
              Opportunity type
              <select
                value={form.type}
                onChange={(e) => update("type", e.target.value)}
              >
                <option>Internship</option>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Apprenticeship</option>
              </select>
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(e) => update("status", e.target.value)}
              >
                <option>Saved</option>
                <option>Applied</option>
                <option>Assessment</option>
                <option>Interview</option>
                <option>Selected</option>
                <option>Rejected</option>
              </select>
            </label>
          </div>

          <div className="form-grid">
            <label>
              Location
              <input
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
                placeholder="e.g. Pune · Hybrid"
              />
            </label>

            <label>
              Date applied
              <input
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
              />
            </label>
          </div>

          <label>
            Found through
            <input
              value={form.source}
              onChange={(e) => update("source", e.target.value)}
              placeholder="e.g. LinkedIn, referral"
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="button button-quiet"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="button button-primary"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : initialApplication
                  ? "Save changes"
                  : "Save application"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

// APPLICATION DETAILS AND ACTIVITY TIMELINE

function ApplicationDetailsModal({ application, onClose, onEdit }) {
  if (!application) return null;

  const details = [
    { label: "Company", value: application.company },
    { label: "Job role", value: application.role },
    { label: "Opportunity type", value: application.type },
    { label: "Location", value: application.location },
    { label: "Date applied", value: formatDate(application.date) },
    { label: "Application source", value: application.source },
  ];

  const activity = [...(application.activity || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  function formatActivityDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function getActivityIcon(action) {
    if (action === "created") return <Plus size={16} />;
    if (action === "status_changed") return <Activity size={16} />;
    if (action === "details_updated") return <Pencil size={16} />;
    return <Activity size={16} />;
  }

  function getActivityTitle(action) {
    if (action === "created") return "Application created";
    if (action === "status_changed") return "Status updated";
    if (action === "details_updated") {
      return "Application details updated";
    }
    return "Activity recorded";
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal application-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-details-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">APPLICATION OVERVIEW</p>
            <h2 id="application-details-title">
              {application.company}
            </h2>
            <p className="muted">{application.role}</p>
          </div>

          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={19} />
          </button>
        </div>

        <div className="details-status-section">
          <span className="details-label">CURRENT STATUS</span>
          <span
            className={`status-pill ${statusClass(application.status)}`}
          >
            <i />
            {application.status}
          </span>
        </div>

        <div className="application-details-grid">
          {details.map((item) => (
            <div className="application-detail-item" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value || "Not provided"}</strong>
            </div>
          ))}
        </div>

        <div className="activity-section">
          <div className="activity-heading">
            <div>
              <p className="eyebrow">HISTORY</p>
              <h3>Activity timeline</h3>
            </div>

            <span className="activity-count">
              {activity.length} {activity.length === 1 ? "event" : "events"}
            </span>
          </div>

          {activity.length === 0 ? (
            <div className="activity-empty">
              <div className="activity-empty-icon">
                <Activity size={19} />
              </div>
              <strong>No activity recorded yet</strong>
              <p>New application updates will appear here automatically.</p>
            </div>
          ) : (
            <div className="activity-timeline">
              {activity.map((item) => (
                <div
                  className="activity-item"
                  key={item._id || item.createdAt}
                >
                  <div
                    className={`activity-icon activity-icon-${item.action}`}
                  >
                    {getActivityIcon(item.action)}
                  </div>

                  <div className="activity-content">
                    <div className="activity-item-heading">
                      <strong>{getActivityTitle(item.action)}</strong>
                      <span>{formatActivityDate(item.createdAt)}</span>
                    </div>

                    <p>{item.description}</p>

                    {item.action === "status_changed" && (
                      <div className="activity-status-change">
                        <span>{item.oldValue}</span>
                        <span className="activity-arrow">→</span>
                        <span>{item.newValue}</span>
                      </div>
                    )}

                    {item.action === "details_updated" && (
                      <div className="activity-change-details">
                        {item.oldValue && (
                          <div>
                            <span>Previous</span>
                            <p>{item.oldValue}</p>
                          </div>
                        )}
                        {item.newValue && (
                          <div>
                            <span>Updated</span>
                            <p>{item.newValue}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button className="button button-quiet" onClick={onClose}>
            Close
          </button>

          <button
            className="button button-primary"
            onClick={() => onEdit(application)}
          >
            <Pencil size={15} />
            Edit application
          </button>
        </div>
      </section>
    </div>
  );
}

// INTERVIEW SCHEDULING MODAL

function InterviewModal({
  applications,
  initialInterview = null,
  onClose,
  onSave,
  saving,
}) {
  const [form, setForm] = useState(() => ({
    application:
      initialInterview?.applicationId ||
      initialInterview?.application?._id ||
      initialInterview?.application ||
      "",
    round: initialInterview?.round || "Technical Interview",
    date: initialInterview?.date || "",
    time: initialInterview?.time || "10:00",
    mode: initialInterview?.mode || "Online",
    meetingLink: initialInterview?.meetingLink || "",
    location: initialInterview?.location || "",
    status: initialInterview?.status || "Upcoming",
    outcome: initialInterview?.outcome || "",
    notes: initialInterview?.notes || "",
  }));

  const [error, setError] = useState("");

  function update(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function submit(event) {
    event.preventDefault();

    if (!form.application) {
      setError("Please select an application.");
      return;
    }

    if (!form.date || !form.time) {
      setError("Please provide the interview date and time.");
      return;
    }

    if (!form.round.trim()) {
      setError("Please enter the interview round.");
      return;
    }

    if (form.mode === "Online" && form.meetingLink.trim()) {
      try {
        new URL(form.meetingLink);
      } catch {
        setError("Please enter a valid meeting URL.");
        return;
      }
    }

    setError("");

    onSave({
      ...form,
      round: form.round.trim(),
      meetingLink: form.meetingLink.trim(),
      location: form.location.trim(),
      outcome: form.outcome.trim(),
      notes: form.notes.trim(),
    });
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <section
        className="modal interview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="interview-modal-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">INTERVIEW MANAGEMENT</p>
            <h2 id="interview-modal-title">
              {initialInterview ? "Edit interview" : "Schedule an interview"}
            </h2>
            <p className="muted">
              Keep your interview schedule and preparation details together.
            </p>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit} className="application-form">
          <label>
            Related application
            <select
              value={form.application}
              onChange={(e) => update("application", e.target.value)}
              required
            >
              <option value="">Select a company and role</option>
              {applications.map((application) => (
                <option key={application.id} value={application.id}>
                  {application.company} — {application.role}
                </option>
              ))}
            </select>
          </label>

          <label>
            Interview round
            <input
              value={form.round}
              onChange={(e) => update("round", e.target.value)}
              placeholder="e.g. Technical Interview"
              required
            />
          </label>

          <div className="form-grid">
            <label>
              Interview date
              <input
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                required
              />
            </label>

            <label>
              Interview time
              <input
                type="time"
                value={form.time}
                onChange={(e) => update("time", e.target.value)}
                required
              />
            </label>
          </div>

          <div className="form-grid">
            <label>
              Interview mode
              <select
                value={form.mode}
                onChange={(e) => update("mode", e.target.value)}
              >
                <option>Online</option>
                <option>On-site</option>
                <option>Phone</option>
              </select>
            </label>

            <label>
              Interview status
              <select
                value={form.status}
                onChange={(e) => update("status", e.target.value)}
              >
                <option>Upcoming</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </label>
          </div>

          {form.mode === "Online" ? (
            <label>
              Meeting link
              <input
                type="url"
                value={form.meetingLink}
                onChange={(e) => update("meetingLink", e.target.value)}
                placeholder="https://meet.google.com/..."
              />
            </label>
          ) : (
            <label>
              Location / contact details
              <input
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
                placeholder="Interview location or phone details"
              />
            </label>
          )}

          <label>
            Outcome
            <input
              value={form.outcome}
              onChange={(e) => update("outcome", e.target.value)}
              placeholder="e.g. Awaiting feedback"
            />
          </label>

          <label>
            Notes
            <textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Topics to prepare, interviewer details, or feedback..."
              rows={3}
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="button button-quiet"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="button button-primary"
              disabled={saving || applications.length === 0}
            >
              {saving
                ? "Saving..."
                : initialInterview
                  ? "Save changes"
                  : "Schedule interview"}
            </button>
          </div>

          {applications.length === 0 && (
            <p className="muted">
              Add an application first to schedule an interview.
            </p>
          )}
        </form>
      </section>
    </div>
  );
}

// INTERVIEW DETAILS MODAL

function InterviewDetailsModal({ interview, onClose, onEdit }) {
  if (!interview) return null;

  const modeIcon =
    interview.mode === "Online"
      ? <Video size={16} />
      : interview.mode === "Phone"
        ? <Phone size={16} />
        : <MapPin size={16} />;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="interview-details-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">INTERVIEW DETAILS</p>
            <h2 id="interview-details-title">{interview.company}</h2>
            <p className="muted">{interview.role}</p>
          </div>

          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={19} />
          </button>
        </div>

        <div className="details-status-section">
          <span className="details-label">INTERVIEW STATUS</span>
          <span className={`status-pill ${statusClass(interview.status)}`}>
            <i />
            {interview.status}
          </span>
        </div>

        <div className="application-details-grid">
          <div className="application-detail-item">
            <span>Interview round</span>
            <strong>{interview.round}</strong>
          </div>

          <div className="application-detail-item">
            <span>Date</span>
            <strong>{formatInterviewDate(interview.date)}</strong>
          </div>

          <div className="application-detail-item">
            <span>Time</span>
            <strong>{formatTime(interview.time)}</strong>
          </div>

          <div className="application-detail-item">
            <span>Mode</span>
            <strong>{interview.mode}</strong>
          </div>

          <div className="application-detail-item">
            <span>Location / meeting</span>
            <strong>
              {interview.mode === "Online"
                ? interview.meetingLink || "Not provided"
                : interview.location || "Not provided"}
            </strong>
          </div>

          <div className="application-detail-item">
            <span>Outcome</span>
            <strong>{interview.outcome || "Not recorded"}</strong>
          </div>
        </div>

        {interview.meetingLink && (
          <a
            className="button button-quiet"
            href={interview.meetingLink}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} />
            Open meeting link
          </a>
        )}

        <div className="activity-section">
          <div className="activity-heading">
            <div>
              <p className="eyebrow">PREPARATION</p>
              <h3>Interview notes</h3>
            </div>
          </div>

          <div className="interview-notes">
            {interview.notes || "No notes added for this interview yet."}
          </div>
        </div>

        <div className="modal-actions">
          <button className="button button-quiet" onClick={onClose}>
            Close
          </button>

          <button
            className="button button-primary"
            onClick={() => onEdit(interview)}
          >
            <Pencil size={15} />
            Edit interview
          </button>
        </div>
      </section>
    </div>
  );
}

// INTERVIEW PAGE

function InterviewPage({
  interviews,
  applications,
  loading,
  onAdd,
  onEdit,
  onDelete,
  onView,
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All interviews");

  const upcoming = interviews.filter(
    (item) => item.status === "Upcoming"
  );

  const completed = interviews.filter(
    (item) => item.status === "Completed"
  );

  const cancelled = interviews.filter(
    (item) => item.status === "Cancelled"
  );

  const filteredInterviews = useMemo(() => {
    return interviews.filter((interview) => {
      const matchesQuery =
        `${interview.company} ${interview.role} ${interview.round}`
          .toLowerCase()
          .includes(query.toLowerCase());

      const matchesFilter =
        filter === "All interviews" || interview.status === filter;

      return matchesQuery && matchesFilter;
    });
  }, [interviews, query, filter]);

  const sortedInterviews = [...filteredInterviews].sort((a, b) => {
    const first = new Date(`${a.date}T${a.time || "00:00"}`).getTime();
    const second = new Date(`${b.date}T${b.time || "00:00"}`).getTime();

    return first - second;
  });

  return (
    <>
      <section className="metrics-grid interview-metrics">
        <MetricCard
          label="Total interviews"
          value={interviews.length.toString().padStart(2, "0")}
          note="All scheduled interviews"
          icon={CalendarDays}
          trend="Interview activity"
        />

        <MetricCard
          label="Upcoming"
          value={upcoming.length.toString().padStart(2, "0")}
          note="Prepare for what's next"
          icon={Clock}
          trend="Next steps"
        />

        <MetricCard
          label="Completed"
          value={completed.length.toString().padStart(2, "0")}
          note="Past interview rounds"
          icon={CheckCircle2}
          trend="Progress"
        />

        <MetricCard
          label="Cancelled"
          value={cancelled.length.toString().padStart(2, "0")}
          note="Cancelled interviews"
          icon={CalendarCheck}
          trend="Schedule"
        />
      </section>

      <section className="panel interviews-panel">
        <div className="panel-heading">
          <div>
            <h2>Your interview schedule</h2>
            <p>Manage upcoming rounds and review past interviews.</p>
          </div>

          <button
            className="button button-primary"
            onClick={onAdd}
            disabled={applications.length === 0}
          >
            <Plus size={16} />
            Schedule interview
          </button>
        </div>

        <div className="table-toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, role or round..."
              aria-label="Search interviews"
            />

            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <label className="filter-control">
            <Filter size={15} />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter interviews"
            >
              <option>All interviews</option>
              <option>Upcoming</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        <div className="interview-list">
          {loading ? (
            <div className="empty-state">
              Loading your interviews...
            </div>
          ) : sortedInterviews.length === 0 ? (
            <div className="interview-empty">
              <div className="activity-empty-icon">
                <CalendarDays size={22} />
              </div>

              <h3>
                {interviews.length
                  ? "No matching interviews"
                  : "No interviews scheduled yet"}
              </h3>

              <p>
                {interviews.length
                  ? "Try changing your search or filter."
                  : "Schedule your first interview to start tracking your progress."}
              </p>

              {interviews.length === 0 && applications.length > 0 && (
                <button
                  className="button button-primary"
                  onClick={onAdd}
                >
                  <Plus size={16} />
                  Schedule your first interview
                </button>
              )}

              {applications.length === 0 && (
                <p className="muted">
                  Create an application before scheduling an interview.
                </p>
              )}
            </div>
          ) : (
            sortedInterviews.map((interview) => (
              <article className="interview-card" key={interview.id}>
                <div className="interview-date-block">
                  <span>
                    {new Date(`${interview.date}T12:00:00`)
                      .toLocaleDateString("en-IN", { month: "short" })
                      .toUpperCase()}
                  </span>

                  <strong>
                    {new Date(`${interview.date}T12:00:00`)
                      .getDate()}
                  </strong>

                  <small>
                    {new Date(`${interview.date}T12:00:00`)
                      .toLocaleDateString("en-IN", { weekday: "short" })}
                  </small>
                </div>

                <div className="interview-card-main">
                  <div className="interview-card-heading">
                    <div>
                      <h3>{interview.company}</h3>
                      <p>{interview.role}</p>
                    </div>

                    <span
                      className={`status-pill ${statusClass(interview.status)}`}
                    >
                      <i />
                      {interview.status}
                    </span>
                  </div>

                  <div className="interview-meta">
                    <span>
                      <FileText size={14} />
                      {interview.round}
                    </span>

                    <span>
                      <Clock size={14} />
                      {formatTime(interview.time)}
                    </span>

                    <span>
                      {interview.mode === "Online"
                        ? <Video size={14} />
                        : interview.mode === "Phone"
                          ? <Phone size={14} />
                          : <MapPin size={14} />}
                      {interview.mode}
                    </span>
                  </div>

                  {interview.outcome && (
                    <p className="interview-outcome">
                      Outcome: {interview.outcome}
                    </p>
                  )}
                </div>

                <div className="interview-card-actions">
                  <button
                    className="icon-button"
                    title="View details"
                    aria-label="View interview details"
                    onClick={() => onView(interview)}
                  >
                    <ExternalLink size={16} />
                  </button>

                  <button
                    className="icon-button"
                    title="Edit interview"
                    aria-label="Edit interview"
                    onClick={() => onEdit(interview)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="icon-button interview-delete-button"
                    title="Delete interview"
                    aria-label="Delete interview"
                    onClick={() => onDelete(interview)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="panel-footer">
          <span>
            Showing {sortedInterviews.length} of {interviews.length} interviews
          </span>
        </div>
      </section>
    </>
  );
}

// MAIN APPLICATION

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("careertrack-user")
      ) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("careertrack-token") || ""
  );

  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);

  const [loadingApplications, setLoadingApplications] = useState(false);
  const [loadingInterviews, setLoadingInterviews] = useState(false);

  const [savingApplication, setSavingApplication] = useState(false);
  const [savingInterview, setSavingInterview] = useState(false);

  const [deletingApplicationId, setDeletingApplicationId] = useState(null);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All statuses");

  const [showModal, setShowModal] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);

  const [activeNav, setActiveNav] = useState("Overview");
  const [notice, setNotice] = useState("");

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [viewingApplication, setViewingApplication] = useState(null);

  const [selectedInterview, setSelectedInterview] = useState(null);
  const [viewingInterview, setViewingInterview] = useState(null);

  const [openMenuId, setOpenMenuId] = useState(null);

  function showNotice(message) {
    setNotice(message);

    window.setTimeout(() => {
      setNotice("");
    }, 3000);
  }

  // LOGIN

  function handleLogin(data) {
    localStorage.setItem(
      "careertrack-user",
      JSON.stringify(data.user)
    );

    localStorage.setItem("careertrack-token", data.token);

    setUser(data.user);
    setToken(data.token);
  }

  // LOGOUT

  function handleLogout() {
    setViewingApplication(null);
    setViewingInterview(null);

    localStorage.removeItem("careertrack-user");
    localStorage.removeItem("careertrack-token");

    setUser(null);
    setToken("");

    setApplications([]);
    setInterviews([]);

    setQuery("");
    setFilter("All statuses");

    setActiveNav("Overview");

    setSelectedApplication(null);
    setSelectedInterview(null);

    setOpenMenuId(null);
    setShowModal(false);
    setShowInterviewModal(false);
  }

  // LOAD APPLICATIONS

  useEffect(() => {
    if (!token) {
      setApplications([]);
      setLoadingApplications(false);
      return;
    }

    let isActive = true;

    async function loadApplications() {
      setLoadingApplications(true);

      try {
        const data = await apiRequest("/applications", token);

        if (isActive) {
          setApplications(
            (data.applications || []).map(normalizeApplication)
          );
        }
      } catch (error) {
        if (isActive) {
          showNotice(error.message || "Unable to load applications.");
        }
      } finally {
        if (isActive) {
          setLoadingApplications(false);
        }
      }
    }

    loadApplications();

    return () => {
      isActive = false;
    };
  }, [token]);

  // LOAD INTERVIEWS

  useEffect(() => {
    if (!token) {
      setInterviews([]);
      setLoadingInterviews(false);
      return;
    }

    let isActive = true;

    async function loadInterviews() {
      setLoadingInterviews(true);

      try {
        const data = await apiRequest("/interviews", token);

        if (isActive) {
          setInterviews(
            (data.interviews || []).map(normalizeInterview)
          );
        }
      } catch (error) {
        if (isActive) {
          showNotice(error.message || "Unable to load interviews.");
        }
      } finally {
        if (isActive) {
          setLoadingInterviews(false);
        }
      }
    }

    loadInterviews();

    return () => {
      isActive = false;
    };
  }, [token]);

  // SAVE APPLICATION

  async function saveApplication(application) {
    setSavingApplication(true);

    try {
      if (selectedApplication) {
        const data = await apiRequest(
          `/applications/${selectedApplication.id}`,
          token,
          {
            method: "PUT",
            body: JSON.stringify(application),
          }
        );

        const updatedApplication = normalizeApplication(
          data.application
        );

        setApplications((current) =>
          current.map((item) =>
            item.id === updatedApplication.id
              ? updatedApplication
              : item
          )
        );

        setViewingApplication((current) =>
          current?.id === updatedApplication.id
            ? updatedApplication
            : current
        );

        showNotice("Application updated successfully.");
      } else {
        const data = await apiRequest(
          "/applications",
          token,
          {
            method: "POST",
            body: JSON.stringify(application),
          }
        );

        const savedApplication = normalizeApplication(
          data.application
        );

        setApplications((current) => [
          savedApplication,
          ...current,
        ]);

        showNotice("Application saved successfully.");
      }

      setShowModal(false);
      setSelectedApplication(null);
    } catch (error) {
      showNotice(error.message || "Unable to save application.");
    } finally {
      setSavingApplication(false);
    }
  }

  // DELETE APPLICATION

  async function deleteApplication(application) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the application at ${application.company}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setOpenMenuId(null);
    setDeletingApplicationId(application.id);

    try {
      await apiRequest(
        `/applications/${application.id}`,
        token,
        { method: "DELETE" }
      );

      setApplications((current) =>
        current.filter((item) => item.id !== application.id)
      );

      setViewingApplication((current) =>
        current?.id === application.id ? null : current
      );

      // Refresh interviews because the linked application was deleted.
      const data = await apiRequest("/interviews", token);
      setInterviews((data.interviews || []).map(normalizeInterview));

      showNotice("Application deleted successfully.");
    } catch (error) {
      showNotice(error.message || "Unable to delete application.");
    } finally {
      setDeletingApplicationId(null);
    }
  }

  function openEditModal(application) {
    setViewingApplication(null);
    setSelectedApplication(application);
    setOpenMenuId(null);
    setShowModal(true);
  }

  function openAddModal() {
    setSelectedApplication(null);
    setViewingApplication(null);
    setOpenMenuId(null);
    setShowModal(true);
  }

  function openDetailsModal(application) {
    setOpenMenuId(null);
    setViewingApplication(application);
  }

  // SCHEDULE OR UPDATE INTERVIEW

  async function saveInterview(interviewData) {
    setSavingInterview(true);

    try {
      if (selectedInterview) {
        const data = await apiRequest(
          `/interviews/${selectedInterview.id}`,
          token,
          {
            method: "PUT",
            body: JSON.stringify(interviewData),
          }
        );

        const updatedInterview = normalizeInterview(data.interview);

        setInterviews((current) =>
          current.map((item) =>
            item.id === updatedInterview.id
              ? updatedInterview
              : item
          )
        );

        setViewingInterview((current) =>
          current?.id === updatedInterview.id
            ? updatedInterview
            : current
        );

        showNotice("Interview updated successfully.");
      } else {
        const data = await apiRequest(
          "/interviews",
          token,
          {
            method: "POST",
            body: JSON.stringify(interviewData),
          }
        );

        const savedInterview = normalizeInterview(data.interview);

        setInterviews((current) => [
          ...current,
          savedInterview,
        ]);

        showNotice("Interview scheduled successfully.");
      }

      setShowInterviewModal(false);
      setSelectedInterview(null);
    } catch (error) {
      showNotice(error.message || "Unable to save interview.");
    } finally {
      setSavingInterview(false);
    }
  }

  // DELETE INTERVIEW

  async function deleteInterview(interview) {
    const confirmed = window.confirm(
      `Delete the interview for ${interview.company}?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(
        `/interviews/${interview.id}`,
        token,
        { method: "DELETE" }
      );

      setInterviews((current) =>
        current.filter((item) => item.id !== interview.id)
      );

      setViewingInterview((current) =>
        current?.id === interview.id ? null : current
      );

      showNotice("Interview deleted successfully.");
    } catch (error) {
      showNotice(error.message || "Unable to delete interview.");
    }
  }

  function openAddInterviewModal() {
    setSelectedInterview(null);
    setViewingInterview(null);
    setShowInterviewModal(true);
  }

  function openEditInterviewModal(interview) {
    setViewingInterview(null);
    setSelectedInterview(interview);
    setShowInterviewModal(true);
  }

  // APPLICATION SEARCH AND FILTER

  const filteredApplications = useMemo(
    () =>
      applications.filter((application) => {
        const matchesQuery =
          `${application.company} ${application.role}`
            .toLowerCase()
            .includes(query.toLowerCase());

        const matchesStatus =
          filter === "All statuses" ||
          application.status === filter;

        return matchesQuery && matchesStatus;
      }),
    [applications, query, filter]
  );

  // DASHBOARD METRICS

  const counts = {
    total: applications.length,

    active: applications.filter((application) =>
      ["Applied", "Assessment", "Interview"].includes(
        application.status
      )
    ).length,

    interviews: interviews.filter(
      (interview) => interview.status === "Upcoming"
    ).length,

    offers: applications.filter(
      (application) => application.status === "Selected"
    ).length,
  };

  // EXPORT CSV

  function exportCsv() {
    const headers = [
      "Company",
      "Role",
      "Type",
      "Location",
      "Date",
      "Status",
      "Source",
    ];

    const rows = applications.map((application) => [
      application.company,
      application.role,
      application.type,
      application.location,
      application.date,
      application.status,
      application.source,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replaceAll('"', '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], {
        type: "text/csv;charset=utf-8;",
      })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "careertrack-applications.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  // AUTHENTICATION SCREEN

  if (!user || !token) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setActiveNav("Overview");
          }}
        >
          <span className="brand-mark">
            <BriefcaseBusiness size={18} />
          </span>

          <span>
            careertrack<span className="brand-period">.</span>
          </span>
        </a>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="primary-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon, count }) => (
            <button
              key={label}
              className={`nav-item ${
                activeNav === label ? "active" : ""
              }`}
              onClick={() => setActiveNav(label)}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>

              {count && (
                <span className="nav-count">
                  {applications.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon">
              <Target size={17} />
            </div>

            <p className="tip-title">Small steps add up.</p>

            <p className="tip-copy">
              Keep your applications updated to see your progress clearly.
            </p>
          </div>

          <button
            className={`nav-item ${
              activeNav === "Settings" ? "active" : ""
            }`}
            onClick={() => setActiveNav("Settings")}
          >
            <Settings size={17} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">
              {(user.name || "U").slice(0, 1).toUpperCase()}
            </div>

            <div className="profile-text">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>

            <button
              type="button"
              className="profile-logout"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
            >
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-slash">/</span>
            <strong>{activeNav}</strong>
          </div>

          <div className="topbar-actions">
            <div className="command-hint">
              <Command size={13} />
              <span>K</span>
            </div>

            <button
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <i />
            </button>

            <div className="top-avatar">
              {(user.name || "U").slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">CAREERTRACK WORKSPACE</p>

              <h1>
                {activeNav === "Overview"
                  ? `Good evening, ${(user.name || "there").split(" ")[0]}.`
                  : activeNav}
              </h1>

              <p className="page-subtitle">
                {activeNav === "Overview"
                  ? "A clear view of your internship and placement search."
                  : activeNav === "Interviews"
                    ? "Plan interviews, track outcomes and stay prepared."
                    : `Your ${activeNav.toLowerCase()} workspace.`}
              </p>
            </div>

            {activeNav === "Interviews" ? (
              <button
                className="button button-primary"
                onClick={openAddInterviewModal}
                disabled={applications.length === 0}
              >
                <Plus size={17} />
                Schedule interview
              </button>
            ) : (
              <button
                className="button button-primary"
                onClick={openAddModal}
              >
                <Plus size={17} />
                Add application
              </button>
            )}
          </section>

          {activeNav === "Interviews" ? (
            <InterviewPage
              interviews={interviews}
              applications={applications}
              loading={loadingInterviews}
              onAdd={openAddInterviewModal}
              onEdit={openEditInterviewModal}
              onDelete={deleteInterview}
              onView={setViewingInterview}
            />
          ) : activeNav === "Overview" || activeNav === "Applications" ? (
            <>
              <section
                className="metrics-grid"
                aria-label="Application summary"
              >
                <MetricCard
                  label="Total applications"
                  value={counts.total.toString().padStart(2, "0")}
                  note="Across all opportunities"
                  icon={BriefcaseBusiness}
                  trend="Your activity"
                />

                <MetricCard
                  label="In progress"
                  value={counts.active.toString().padStart(2, "0")}
                  note="Awaiting next steps"
                  icon={Activity}
                  trend="Active pipeline"
                />

                <MetricCard
                  label="Upcoming interviews"
                  value={counts.interviews.toString().padStart(2, "0")}
                  note="Prepare for your next round"
                  icon={CalendarDays}
                  trend="Next milestone"
                />

                <MetricCard
                  label="Offers received"
                  value={counts.offers.toString().padStart(2, "0")}
                  note="A result worth celebrating"
                  icon={Sparkles}
                  trend="Great progress"
                />
              </section>

              <section className="content-grid">
                <article className="panel applications-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>
                        {activeNav === "Overview"
                          ? "Recent applications"
                          : "All applications"}
                      </h2>
                      <p>Track every opportunity from one place.</p>
                    </div>

                    {activeNav === "Overview" && (
                      <button
                        className="text-button"
                        onClick={() => setActiveNav("Applications")}
                      >
                        View all <ExternalLink size={14} />
                      </button>
                    )}
                  </div>

                  <div className="table-toolbar">
                    <div className="search-box">
                      <Search size={16} />

                      <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search companies or roles..."
                        aria-label="Search applications"
                      />

                      {query && (
                        <button
                          onClick={() => setQuery("")}
                          aria-label="Clear search"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    <label className="filter-control">
                      <Filter size={15} />

                      <select
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                        aria-label="Filter by status"
                      >
                        <option>All statuses</option>
                        <option>Saved</option>
                        <option>Applied</option>
                        <option>Assessment</option>
                        <option>Interview</option>
                        <option>Selected</option>
                        <option>Rejected</option>
                      </select>

                      <ChevronDown size={14} />
                    </label>

                    <button
                      className="icon-button export-button"
                      onClick={exportCsv}
                      aria-label="Export applications as CSV"
                      title="Export CSV"
                      disabled={!applications.length}
                    >
                      <Download size={16} />
                    </button>
                  </div>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>COMPANY / ROLE</th>
                          <th>TYPE</th>
                          <th>DATE ADDED</th>
                          <th>STATUS</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>

                      <tbody>
                        {loadingApplications ? (
                          <tr>
                            <td colSpan="5" className="empty-state">
                              Loading your applications...
                            </td>
                          </tr>
                        ) : filteredApplications.length ? (
                          filteredApplications.map((application) => (
                            <tr key={application.id}>
                              <td>
                                <div className="company-cell">
                                  <div className="company-logo">
                                    {application.company
                                      .slice(0, 1)
                                      .toUpperCase()}
                                  </div>

                                  <div>
                                    <button
                                      type="button"
                                      className="company-details-button"
                                      onClick={() =>
                                        openDetailsModal(application)
                                      }
                                    >
                                      {application.company}
                                    </button>

                                    <span>{application.role}</span>
                                  </div>
                                </div>
                              </td>

                              <td>
                                <span className="type-label">
                                  {application.type}
                                </span>
                              </td>

                              <td className="date-cell">
                                {formatDate(application.date)}
                              </td>

                              <td>
                                <span
                                  className={`status-pill ${statusClass(
                                    application.status
                                  )}`}
                                >
                                  <i />
                                  {application.status}
                                </span>
                              </td>

                              <td>
                                <div className="application-actions">
                                  <button
                                    type="button"
                                    className="icon-button row-menu-button"
                                    aria-label={`Actions for ${application.company}`}
                                    aria-expanded={
                                      openMenuId === application.id
                                    }
                                    onClick={() =>
                                      setOpenMenuId(
                                        openMenuId === application.id
                                          ? null
                                          : application.id
                                      )
                                    }
                                  >
                                    <MoreHorizontal size={18} />
                                  </button>

                                  {openMenuId === application.id && (
                                    <div className="application-action-menu">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          openEditModal(application)
                                        }
                                      >
                                        <Pencil size={14} />
                                        Edit application
                                      </button>

                                      <button
                                        type="button"
                                        className="delete-action"
                                        disabled={
                                          deletingApplicationId === application.id
                                        }
                                        onClick={() =>
                                          deleteApplication(application)
                                        }
                                      >
                                        <Trash2 size={14} />
                                        Delete application
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="5" className="empty-state">
                              <Search size={20} />

                              <strong>
                                {applications.length
                                  ? "No matching applications"
                                  : "No applications yet"}
                              </strong>

                              <span>
                                {applications.length
                                  ? "Try another search or status filter."
                                  : "Add your first opportunity to get started."}
                              </span>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="panel-footer">
                    <span>
                      Showing {filteredApplications.length} of{" "}
                      {applications.length} applications
                    </span>

                    <button
                      onClick={() => setActiveNav("Applications")}
                    >
                      Open application tracker{" "}
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </article>

                <aside className="right-column">
                  <article className="panel focus-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>This week's focus</h2>
                        <p>Keep your next steps visible.</p>
                      </div>

                      <SlidersHorizontal
                        size={17}
                        className="subtle-icon"
                      />
                    </div>

                    <div className="focus-item">
                      <span className="focus-dot blue" />
                      <div>
                        <strong>Prepare for interviews</strong>
                        <span>Review your project explanations</span>
                      </div>
                    </div>

                    <div className="focus-item">
                      <span className="focus-dot amber" />
                      <div>
                        <strong>Follow up on applications</strong>
                        <span>Check for updates after 5–7 days</span>
                      </div>
                    </div>

                    <div className="focus-item">
                      <span className="focus-dot green" />
                      <div>
                        <strong>Build one portfolio feature</strong>
                        <span>Show consistent progress</span>
                      </div>
                    </div>

                    <button
                      className="focus-link"
                      onClick={() => setActiveNav("Preparation")}
                    >
                      Go to preparation <ArrowUpRight size={14} />
                    </button>
                  </article>

                  <article className="quote-card">
                    <div className="quote-mark">“</div>
                    <p>
                      Consistency beats intensity. Make one useful move today.
                    </p>
                    <span>YOUR CAREER, YOUR PACE</span>
                  </article>

                  <div className="help-line">
                    <CircleHelp size={15} />
                    <span>Need a hand?</span>
                    <button
                      onClick={() =>
                        showNotice(
                          "Help centre will be added in a future release."
                        )
                      }
                    >
                      Visit help centre
                    </button>
                  </div>
                </aside>
              </section>
            </>
          ) : (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>{activeNav}</h2>
                  <p>
                    This workspace will be developed in a future module.
                  </p>
                </div>
              </div>

              <div className="interview-empty">
                <div className="activity-empty-icon">
                  <BookOpen size={22} />
                </div>
                <h3>{activeNav} workspace</h3>
                <p>
                  Your existing applications and interview data are safe.
                  This section is not connected yet.
                </p>
              </div>
            </section>
          )}

          <footer className="page-footer">
            <span>
              CareerTrack <span className="footer-dot">·</span>{" "}
              Personal career workspace
            </span>

            <span>Built to keep you moving.</span>
          </footer>
        </div>
      </main>

      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}

      {showModal && (
        <ApplicationModal
          key={selectedApplication?.id || "new-application"}
          onClose={() => {
            if (!savingApplication) {
              setShowModal(false);
              setSelectedApplication(null);
            }
          }}
          onSave={saveApplication}
          saving={savingApplication}
          initialApplication={selectedApplication}
        />
      )}

      {viewingApplication && (
        <ApplicationDetailsModal
          application={viewingApplication}
          onClose={() => setViewingApplication(null)}
          onEdit={openEditModal}
        />
      )}

      {showInterviewModal && (
        <InterviewModal
          key={selectedInterview?.id || "new-interview"}
          applications={applications}
          initialInterview={selectedInterview}
          onClose={() => {
            if (!savingInterview) {
              setShowInterviewModal(false);
              setSelectedInterview(null);
            }
          }}
          onSave={saveInterview}
          saving={savingInterview}
        />
      )}

      {viewingInterview && (
        <InterviewDetailsModal
          interview={viewingInterview}
          onClose={() => setViewingInterview(null)}
          onEdit={openEditInterviewModal}
        />
      )}
    </div>
  );
}
