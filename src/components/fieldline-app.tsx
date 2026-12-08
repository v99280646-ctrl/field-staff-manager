import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import {
  ArrowRight,
  BriefcaseBusiness,
  Camera,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LogOut,
  MapPin,
  Menu,
  LocateFixed,
  List,
  Map as MapIcon,
  Navigation,
  Search,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { distanceInKilometers, sortJobsByProximity } from "@/lib/fieldline-data";
import {
  getAssignedJobs,
  getStaffAttendance,
  saveAttendanceAction,
  updateAssignedJob,
  uploadAttendancePhoto,
  type AttendanceRecord,
  type AssignmentStatus,
  type FieldJob,
} from "@/lib/fieldline-api";
import { useFieldlineSession } from "@/components/fieldline-session";
import "leaflet/dist/leaflet.css";

const signInSchema = z.object({
  phoneOrEmail: z.string().trim().min(1).max(160),
  password: z.string().min(8).max(20),
});

export function FieldlineSignIn() {
  const { signIn } = useFieldlineSession();
  const navigate = useNavigate();
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = signInSchema.safeParse({ phoneOrEmail, password });
    if (!result.success) {
      setError("Enter your phone or email and a valid password.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      await signIn(phoneOrEmail, password);
      void navigate({ to: "/" });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="fieldline-auth-page">
      <section className="fieldline-auth-content" aria-labelledby="signin-title">
        <div className="fieldline-auth-brand">
          <div className="" aria-hidden="true">
            <img src="/chatb-logo.png" alt="chatb fieldline" width={48} height={48} />
          </div>
          <div>
            <p className="fieldline-brand-name">ChatB Fieldline</p>
            <p className="fieldline-brand-caption">FIELD OPERATIONS</p>
          </div>
        </div>

        <div className="fieldline-auth-copy">
          <span className="fieldline-eyebrow">EMPLOYEE ACCESS</span>
          <h1 id="signin-title">Welcome back</h1>
          <p>Sign in to your field workspace.</p>
        </div>

        <form className="fieldline-signin-form" onSubmit={handleSubmit} noValidate>
          <div className="fieldline-form-field">
            <label htmlFor="employee-phone">Phone or email</label>
            <Input
              id="employee-phone"
              type="text"
              autoComplete="username"
              placeholder="Phone number or email"
              maxLength={160}
              value={phoneOrEmail}
              onChange={(event) => setPhoneOrEmail(event.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "signin-error" : undefined}
              className="fieldline-input"
            />
          </div>
          <div className="fieldline-form-field">
            <label htmlFor="employee-password">Password</label>
            <div className="fieldline-password-wrap">
              <Input
                id="employee-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                maxLength={20}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "signin-error" : undefined}
                className="fieldline-input fieldline-password-input"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="fieldline-password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </Button>
            </div>
          </div>
          {error ? (
            <p id="signin-error" className="fieldline-form-error" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="fieldline-signin-button" disabled={isSubmitting}>
            {isSubmitting ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight aria-hidden="true" />
            )}
            {isSubmitting ? "Signing in" : "Sign in"}
          </Button>
        </form>

        <div className="fieldline-demo-note">
          <span className="fieldline-demo-dot" />
          <span>Staff access</span>
        </div>
      </section>
      <div className="fieldline-auth-footer">GREEN FIELD · EMPLOYEE OPERATIONS</div>
    </main>
  );
}

export function FieldlineHeader() {
  const { signOut, locationStatus, staff } = useFieldlineSession();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    void navigate({ to: "/", replace: true });
  }

  const initials = (staff?.name || "S").trim().charAt(0).toUpperCase();

  return (
    <header className="fieldline-header">
      <div className="fieldline-header-inner">
        <div className="fieldline-employee">
          <div className="fieldline-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="fieldline-employee-copy">
            <p className="fieldline-greeting">Hello, {staff?.name || "Staff"}</p>
            <p className="fieldline-role">
              {staff?.staffCode ||
                (locationStatus === "ready" ? "Current location ready" : "Location unavailable")}
            </p>
          </div>
        </div>
        <div className="fieldline-header-actions">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="fieldline-menu-button"
                aria-label="Open menu"
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="fieldline-menu-sheet">
              <SheetHeader className="fieldline-menu-sheet-header">
                <SheetTitle>Fieldline</SheetTitle>
              </SheetHeader>
              <nav className="fieldline-menu-nav" aria-label="Main navigation">
                <SheetClose asChild>
                  <Link to="/" className="fieldline-menu-link">
                    <BriefcaseBusiness aria-hidden="true" />
                    Jobs
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link to="/attendance" className="fieldline-menu-link">
                    <Clock3 aria-hidden="true" />
                    Attendance
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="fieldline-menu-link fieldline-logout-item"
                  >
                    <LogOut aria-hidden="true" />
                    Logout
                  </button>
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function formatDistance(distance: number) {
  if (distance < 1) return `${Math.max(100, Math.round(distance * 1000))} m away`;
  return `${distance.toFixed(1)} km away`;
}

function displayStatus(status: AssignmentStatus) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatScheduledDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date not set"
    : date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function JobCard({ job, onSelect }: { job: FieldJob; onSelect: (job: FieldJob) => void }) {
  const { location } = useFieldlineSession();
  const distance =
    location && job.coordinates ? distanceInKilometers(location, job.coordinates) : job.distanceKm;

  return (
    <article
      className="fieldline-job-card"
      role="button"
      tabIndex={0}
      onClick={() => onSelect(job)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(job);
        }
      }}
    >
      <div className="fieldline-job-main">
        <div className="fieldline-job-icon">
          <BriefcaseBusiness aria-hidden="true" />
        </div>
        <div className="fieldline-job-heading">
          <h2>{job.customerName}</h2>
          <p className="fieldline-job-location">
            <MapPin aria-hidden="true" />
            <span>{job.location || "Location not provided"}</span>
          </p>
        </div>
        <div className="fieldline-job-side">
          <span className={`fieldline-job-status fieldline-status-${job.assignmentStatus}`}>
            {displayStatus(job.assignmentStatus)}
          </span>
          <span className="fieldline-job-distance">
            {distance === null ? "Distance unavailable" : formatDistance(distance)}
          </span>
        </div>
      </div>
      <div className="fieldline-job-details">
        <div className="fieldline-job-detail">
          <BriefcaseBusiness aria-hidden="true" />
          <span>
            <small>Order</small>
            <strong>{job.orderCode}</strong>
          </span>
        </div>
        <div className="fieldline-job-detail">
          <CalendarDays aria-hidden="true" />
          <span>
            <small>Date</small>
            <strong>{formatScheduledDate(job.assignedForDate)}</strong>
          </span>
        </div>
        <div className="fieldline-job-detail">
          <Clock3 aria-hidden="true" />
          <span>
            <small>Time</small>
            <strong>{job.assignedForTime || "Not set"}</strong>
          </span>
        </div>
      </div>
    </article>
  );
}

function JobActionSheet({
  job,
  open,
  onOpenChange,
  onStatusChange,
  onViewDetails,
}: {
  job: FieldJob | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (job: FieldJob, status: "in_progress" | "completed") => Promise<boolean>;
  onViewDetails: () => void;
}) {
  const [saving, setSaving] = useState(false);
  if (!job) return null;
  const nextStatus = job.assignmentStatus === "in_progress" ? "completed" : "in_progress";
  const actionLabel = nextStatus === "completed" ? "Complete job" : "Start job";
  const isComplete = job.assignmentStatus === "completed" || job.assignmentStatus === "cancelled";

  async function handleStatusChange() {
    if (!job) return;
    setSaving(true);
    const updated = await onStatusChange(job, nextStatus);
    setSaving(false);
    if (updated) onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="fieldline-job-action-sheet">
        <SheetHeader className="fieldline-job-sheet-header">
          <SheetTitle>{job.customerName}</SheetTitle>
        </SheetHeader>
        <div className="fieldline-job-action-list">
          {isComplete ? (
            <p className="fieldline-job-update-success">
              <CheckCircle2 aria-hidden="true" />
              {displayStatus(job.assignmentStatus)}
            </p>
          ) : (
            <Button
              type="button"
              size="lg"
              className="fieldline-job-action-button"
              disabled={saving}
              onClick={handleStatusChange}
            >
              {saving ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
              {saving ? "Saving" : actionLabel}
            </Button>
          )}
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="fieldline-job-action-button fieldline-job-action-button-inactive"
            onClick={onViewDetails}
          >
            View details
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function JobDetailSheet({
  job,
  distance,
  open,
  onOpenChange,
  onStatusChange,
}: {
  job: FieldJob | null;
  distance: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (job: FieldJob, status: "in_progress" | "completed") => Promise<boolean>;
}) {
  const [saving, setSaving] = useState(false);
  if (!job) return null;
  const mapsQuery = job.coordinates
    ? `${job.coordinates.latitude},${job.coordinates.longitude}`
    : encodeURIComponent(job.location || job.customerName);
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;
  const nextStatus = job.assignmentStatus === "in_progress" ? "completed" : "in_progress";
  const canUpdate = !["completed", "cancelled"].includes(job.assignmentStatus);

  async function handleStatusChange() {
    if (!job) return;
    setSaving(true);
    const updated = await onStatusChange(job, nextStatus);
    setSaving(false);
    if (updated) onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="fieldline-job-sheet">
        <SheetHeader className="fieldline-job-sheet-header">
          <SheetTitle>{job.customerName}</SheetTitle>
        </SheetHeader>
        <div className="fieldline-job-sheet-body">
          <div className="fieldline-job-status-grid">
            <div>
              <small>Assignment</small>
              <strong className={`fieldline-job-status fieldline-status-${job.assignmentStatus}`}>
                {displayStatus(job.assignmentStatus)}
              </strong>
            </div>
            <div>
              <small>Order</small>
              <strong>{job.orderCode}</strong>
            </div>
          </div>
          <div className="fieldline-job-sheet-location">
            <div>
              <strong>{job.location || "Location not provided"}</strong>
              <span>{distance === null ? "Distance unavailable" : formatDistance(distance)}</span>
            </div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="fieldline-map-link"
              aria-label={`Navigate to ${job.location || job.customerName}`}
            >
              <Navigation aria-hidden="true" />
            </a>
          </div>
          <section className="fieldline-job-sheet-section">
            <h3>Schedule</h3>
            <div className="fieldline-job-total">
              <span>Date</span>
              <strong>{formatScheduledDate(job.assignedForDate)}</strong>
            </div>
            <div className="fieldline-job-total">
              <span>Time</span>
              <strong>{job.assignedForTime || "Not set"}</strong>
            </div>
            <div className="fieldline-job-total">
              <span>Order status</span>
              <strong>{job.orderStatus || "Not set"}</strong>
            </div>
            {job.totalAmount > 0 ? (
              <div className="fieldline-job-total">
                <span>Order total</span>
                <strong>₹{job.totalAmount.toLocaleString("en-IN")}</strong>
              </div>
            ) : null}
          </section>
          <p className="fieldline-job-note">{job.title}</p>
        </div>
        {canUpdate ? (
          <div className="fieldline-job-sheet-footer">
            <Button
              type="button"
              size="lg"
              className="fieldline-job-action-button"
              disabled={saving}
              onClick={handleStatusChange}
            >
              {saving ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
              {saving ? "Saving" : nextStatus === "completed" ? "Complete job" : "Start job"}
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

const escapePopupText = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character] || character,
  );

function JobMap({
  jobs,
  location,
}: {
  jobs: FieldJob[];
  location: { latitude: number; longitude: number } | null;
}) {
  const mapElement = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    void import("leaflet").then((leaflet) => {
      if (cancelled || !mapElement.current) return;

      const mappableJobs = jobs.filter((job) => job.coordinates);
      const center = location ??
        mappableJobs[0]?.coordinates ?? { latitude: 20.5937, longitude: 78.9629 };
      map = leaflet
        .map(mapElement.current, { zoomControl: false })
        .setView([center.latitude, center.longitude], location ? 13 : 5);
      leaflet.control.zoom({ position: "bottomright" }).addTo(map);

      leaflet
        .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        })
        .addTo(map);

      const bounds = leaflet.latLngBounds([]);
      if (location) {
        leaflet
          .circleMarker([location.latitude, location.longitude], {
            radius: 10,
            color: "#ffffff",
            weight: 3,
            fillColor: "#2563eb",
            fillOpacity: 1,
          })
          .bindPopup("<strong>Current location</strong>")
          .addTo(map);
      }
      mappableJobs.forEach((job) => {
        if (!job.coordinates) return;
        const point: [number, number] = [job.coordinates.latitude, job.coordinates.longitude];
        leaflet
          .circleMarker(point, {
            radius: 9,
            color: "#ffffff",
            weight: 2,
            fillColor:
              job.assignmentStatus === "completed"
                ? "#2563eb"
                : job.assignmentStatus === "in_progress"
                  ? "#d18b28"
                  : "#238b57",
            fillOpacity: 1,
          })
          .bindPopup(
            `<strong>${escapePopupText(job.customerName)}</strong><br />${escapePopupText(job.location)}<br />${escapePopupText(displayStatus(job.assignmentStatus))}`,
          )
          .addTo(map!);
        bounds.extend(point);
      });

      if (!location && mappableJobs.length > 1) map.fitBounds(bounds, { padding: [28, 28] });
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [jobs, location]);

  return (
    <section className="fieldline-job-map-section" aria-label="Jobs map">
      <div ref={mapElement} className="fieldline-job-map" />
      <p className="fieldline-map-caption">
        {jobs.length} order{jobs.length === 1 ? "" : "s"} shown on the map
      </p>
    </section>
  );
}

export function FieldlineJobs() {
  const { location, refreshLocation, token, updateToken } = useFieldlineSession();
  const [jobs, setJobs] = useState<FieldJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [datePreset, setDatePreset] = useState<"today" | "yesterday" | "tomorrow" | "custom">(
    "today",
  );
  const [customDate, setCustomDate] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("date");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [selectedJob, setSelectedJob] = useState<FieldJob | null>(null);
  const [jobModalMode, setJobModalMode] = useState<"actions" | "details" | null>(null);
  const latitude = location?.latitude;
  const longitude = location?.longitude;
  const date =
    datePreset === "custom"
      ? customDate
      : datePreset === "today"
        ? getTodayInIndia()
        : (() => {
            const base = new Date();
            const offset = datePreset === "yesterday" ? -1 : 1;
            base.setDate(base.getDate() + offset);
            const year = base.getFullYear();
            const month = String(base.getMonth() + 1).padStart(2, "0");
            const day = String(base.getDate()).padStart(2, "0");
            return `${year}-${month}-${day}`;
          })();

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    getAssignedJobs(
      token,
      {
        date,
        status,
        search,
        sort,
        ...(sort === "distance" && latitude !== undefined && longitude !== undefined
          ? { latitude, longitude }
          : {}),
      },
      updateToken,
    )
      .then((response) => {
        if (active) {
          setJobs(response.data || []);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active)
          setError(requestError instanceof Error ? requestError.message : "Could not load jobs.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date, latitude, longitude, search, sort, status, token, updateToken]);

  const visibleJobs = useMemo(
    () => (sort === "distance" ? sortJobsByProximity(jobs, location) : jobs),
    [jobs, location, sort],
  );

  async function handleStatusChange(job: FieldJob, nextStatus: "in_progress" | "completed") {
    if (!token) return false;
    try {
      const response = await updateAssignedJob(token, job, nextStatus, updateToken);
      const updatedJob = {
        ...job,
        assignmentStatus: response.status,
        orderStatus: response.orderStatus,
      };
      setJobs((current) =>
        current.map((item) => (item.assignmentId === job.assignmentId ? updatedJob : item)),
      );
      setSelectedJob(updatedJob);
      setError("");
      return true;
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Could not update job status.",
      );
      return false;
    }
  }

  return (
    <div
      className={`fieldline-page fieldline-jobs-page ${viewMode === "map" ? "fieldline-map-mode" : ""}`}
    >
      <FieldlineHeader />
      <main className="fieldline-main">
        <div className="fieldline-job-filters">
          <div className="fieldline-filter-date">
            <span>Scheduled date</span>
            <div className="fieldline-date-presets" role="group" aria-label="Scheduled date">
              {(["today", "yesterday", "tomorrow"] as const).map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={datePreset === preset ? "default" : "outline"}
                  onClick={() => setDatePreset(preset)}
                >
                  {preset === "today" ? "Today" : preset === "yesterday" ? "Yesterday" : "Tomorrow"}
                </Button>
              ))}
              <Button
                type="button"
                size="sm"
                variant={datePreset === "custom" ? "default" : "outline"}
                onClick={() => setDatePreset("custom")}
              >
                Custom
              </Button>
            </div>
            {datePreset === "custom" ? (
              <Input
                type="date"
                value={customDate}
                onChange={(event) => setCustomDate(event.target.value)}
              />
            ) : null}
          </div>
          <label className="fieldline-filter-select">
            <span>Status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">All active</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="blocked">Blocked</option>
            </select>
          </label>
          <label className="fieldline-filter-select">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="date">Next scheduled</option>
              <option value="distance">Nearest</option>
            </select>
          </label>
        </div>
        <div className="fieldline-search-wrap">
          <Search aria-hidden="true" />
          <Input
            aria-label="Search jobs by customer or location"
            placeholder="Search customer or location"
            maxLength={80}
            value={search}
            onChange={(event) => setSearch(event.target.value.slice(0, 80))}
            className="fieldline-search-input"
          />
        </div>

        {error ? (
          <p className="fieldline-form-error" role="alert">
            {error}
          </p>
        ) : null}
        {viewMode === "map" ? (
          <JobMap jobs={visibleJobs} location={location} />
        ) : (
          <section className="fieldline-jobs-list" aria-label="Nearby jobs">
            {loading ? (
              <p className="fieldline-loading">
                <LoaderCircle className="animate-spin" aria-hidden="true" />
                Loading assigned jobs
              </p>
            ) : null}
            {!loading && visibleJobs.length
              ? visibleJobs.map((job) => (
                  <JobCard
                    key={job.assignmentId}
                    job={job}
                    onSelect={(selected) => {
                      setSelectedJob(selected);
                      setJobModalMode("actions");
                    }}
                  />
                ))
              : null}
            {!loading && !visibleJobs.length ? (
              <div className="fieldline-empty-state">
                <Search aria-hidden="true" />
                <p>No assigned jobs match these filters.</p>
              </div>
            ) : null}
          </section>
        )}
      </main>
      <footer className="fieldline-jobs-footer">
        <div className="fieldline-jobs-footer-inner">
          <Button
            type="button"
            variant={viewMode === "list" ? "default" : "outline"}
            className={`fieldline-jobs-view-button ${viewMode !== "list" ? "fieldline-jobs-view-button-inactive" : ""}`}
            onClick={() => setViewMode("list")}
          >
            <List aria-hidden="true" />
            List
          </Button>
          <Button
            type="button"
            variant={viewMode === "map" ? "default" : "outline"}
            className={`fieldline-jobs-view-button ${viewMode !== "map" ? "fieldline-jobs-view-button-inactive" : ""}`}
            onClick={() => {
              setViewMode("map");
              refreshLocation();
            }}
          >
            <MapIcon aria-hidden="true" />
            Map
          </Button>
        </div>
      </footer>
      <JobActionSheet
        job={selectedJob}
        open={jobModalMode === "actions"}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedJob(null);
            setJobModalMode(null);
          }
        }}
        onStatusChange={handleStatusChange}
        onViewDetails={() => {
          setJobModalMode("details");
        }}
      />
      <JobDetailSheet
        job={selectedJob}
        distance={
          selectedJob && location && selectedJob.coordinates
            ? distanceInKilometers(location, selectedJob.coordinates)
            : (selectedJob?.distanceKm ?? null)
        }
        open={jobModalMode === "details"}
        onStatusChange={handleStatusChange}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedJob(null);
            setJobModalMode(null);
          }
        }}
      />
    </div>
  );
}

type CameraTarget = "selfie" | "sitePhoto";

function CameraCaptureSheet({
  target,
  open,
  onOpenChange,
  onCapture,
}: {
  target: CameraTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (file: File) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [streamReady, setStreamReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !target) return;
    let active = true;
    let stream: MediaStream | null = null;
    const videoElement = videoRef.current;
    setError("");
    setStreamReady(false);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Live camera is unavailable. Use the camera button to open your device camera.");
      return;
    }
    navigator.mediaDevices
      .getUserMedia({
        audio: false,
        video:
          target === "selfie"
            ? { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }
            : {
                facingMode: { ideal: "environment" },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
      })
      .then(async (cameraStream) => {
        if (!active) {
          cameraStream.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = cameraStream;
        if (videoElement) {
          videoElement.srcObject = cameraStream;
          await videoElement.play().catch(() => undefined);
        }
        setStreamReady(true);
      })
      .catch(() =>
        setError("Live preview was blocked. Use the camera button to open your device camera."),
      );
    return () => {
      active = false;
      stream?.getTracks().forEach((track) => track.stop());
      if (videoElement) videoElement.srcObject = null;
    };
  }, [open, target]);

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1280 / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Could not capture the photo. Try again.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Could not capture the photo. Try again.");
          return;
        }
        onCapture(new File([blob], `${target}-${Date.now()}.jpg`, { type: "image/jpeg" }));
        onOpenChange(false);
      },
      "image/jpeg",
      0.82,
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="fieldline-camera-sheet">
        <SheetHeader className="fieldline-attendance-sheet-header">
          <SheetTitle>{target === "selfie" ? "Attendance selfie" : "Work-site photo"}</SheetTitle>
          <SheetDescription>Capture a photo with your device camera.</SheetDescription>
        </SheetHeader>
        <video ref={videoRef} className="fieldline-camera-preview" autoPlay playsInline muted />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture={target === "selfie" ? "user" : "environment"}
          className="fieldline-native-camera-input"
          aria-label={target === "selfie" ? "Capture attendance selfie" : "Capture work-site photo"}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onCapture(file);
              onOpenChange(false);
            }
          }}
        />
        {error ? (
          <p className="fieldline-form-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="fieldline-camera-actions">
          <Button type="button" size="lg" disabled={!streamReady} onClick={capturePhoto}>
            <Camera aria-hidden="true" />
            Capture preview
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera aria-hidden="true" />
            Open device camera
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const getTodayInIndia = () => {
  const values = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(new Date())
      .map(({ type, value }) => [type, value]),
  );
  return `${values["year"]}-${values["month"]}-${values["day"]}`;
};

const formatAttendanceDate = (value: string) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
};

const formatAttendanceTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : "—";

const getAttendanceTimes = (record: AttendanceRecord) => {
  const sessions = record.sessions || [];
  return {
    checkIn: record.checkIn || sessions.find((session) => session.checkInAt)?.checkInAt || null,
    checkOut:
      record.checkOut ||
      [...sessions].reverse().find((session) => session.checkOutAt)?.checkOutAt ||
      null,
  };
};

const getAttendanceEvidence = (record: AttendanceRecord) => {
  const sessions = record.sessions || [];
  const locationSession = [...sessions]
    .reverse()
    .find((session) => session.checkOutLocation || session.checkInLocation);
  const location = locationSession?.checkOutLocation || locationSession?.checkInLocation || null;
  const photos = sessions
    .flatMap((session) => [
      session.checkInSelfieUrl ? { label: "Check-in selfie", url: session.checkInSelfieUrl } : null,
      session.checkOutSelfieUrl
        ? { label: "Check-out selfie", url: session.checkOutSelfieUrl }
        : null,
      session.checkInSitePhotoUrl
        ? { label: "Check-in site photo", url: session.checkInSitePhotoUrl }
        : null,
      session.checkOutSitePhotoUrl
        ? { label: "Check-out site photo", url: session.checkOutSitePhotoUrl }
        : null,
    ])
    .filter((photo): photo is { label: string; url: string } =>
      Boolean(photo && /^https?:\/\//i.test(photo.url)),
    );
  return { location, photos };
};

const getWorkedDuration = (record: AttendanceRecord) => {
  const sessions = record.sessions || [];
  const minutes = sessions.reduce((total, session) => {
    if (!session.checkInAt || !session.checkOutAt) return total;
    return (
      total +
      Math.max(
        0,
        Math.floor(
          (new Date(session.checkOutAt).getTime() - new Date(session.checkInAt).getTime()) / 60000,
        ),
      )
    );
  }, 0);
  const fallbackMinutes =
    !minutes && record.checkIn && record.checkOut
      ? Math.max(
          0,
          Math.floor(
            (new Date(record.checkOut).getTime() - new Date(record.checkIn).getTime()) / 60000,
          ),
        )
      : minutes;
  if (!fallbackMinutes) return "—";
  return `${Math.floor(fallbackMinutes / 60)}h ${fallbackMinutes % 60}m`;
};

export function FieldlineAttendance() {
  const { token, staff, attendanceRequirements, refreshLocation, updateToken } =
    useFieldlineSession();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const [capturedLocation, setCapturedLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
  } | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [sitePhotoFile, setSitePhotoFile] = useState<File | null>(null);
  const [cameraTarget, setCameraTarget] = useState<CameraTarget | null>(null);
  const today = getTodayInIndia();
  const todayRecord = records.find((record) => record.date === today);
  const hasOpenSession =
    Boolean(todayRecord?.sessions?.some((session) => session.checkInAt && !session.checkOutAt)) ||
    Boolean(todayRecord?.checkIn && !todayRecord?.checkOut && !todayRecord.sessions?.length);
  const actionLabel = hasOpenSession ? "Check out" : "Check in";
  const locationReady = !attendanceRequirements.requireLocation || Boolean(capturedLocation);
  const selfieReady = !attendanceRequirements.requireSelfie || Boolean(selfieFile);
  const sitePhotoReady = !attendanceRequirements.requireSitePhoto || Boolean(sitePhotoFile);

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    getStaffAttendance(token, updateToken)
      .then((response) => {
        if (active) {
          setRecords(response.data || []);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active)
          setError(
            requestError instanceof Error ? requestError.message : "Could not load attendance.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, updateToken]);

  function openActionSheet() {
    setError("");
    setSuccessMessage("");
    setCapturedLocation(null);
    setSelfieFile(null);
    setSitePhotoFile(null);
    setIsActionSheetOpen(true);
  }

  async function captureCurrentLocation() {
    setError("");
    const nextLocation = await refreshLocation();
    if (!nextLocation) {
      setError("Location access is unavailable. Check your device permission and try again.");
      return;
    }
    setCapturedLocation({
      latitude: nextLocation.latitude,
      longitude: nextLocation.longitude,
      ...(nextLocation.accuracy !== undefined ? { accuracy: nextLocation.accuracy } : {}),
    });
  }

  async function confirmAttendanceAction() {
    if (!token || !staff || saving) return;
    setSaving(true);
    setError("");
    try {
      const evidence: {
        location?: { latitude: number; longitude: number; accuracy?: number };
        selfieUrl?: string;
        sitePhotoUrl?: string;
      } = {};
      if (capturedLocation) evidence.location = capturedLocation;
      if (selfieFile)
        evidence.selfieUrl = await uploadAttendancePhoto(
          token,
          staff.staffId,
          selfieFile,
          updateToken,
        );
      if (sitePhotoFile)
        evidence.sitePhotoUrl = await uploadAttendancePhoto(
          token,
          staff.staffId,
          sitePhotoFile,
          updateToken,
        );
      await saveAttendanceAction(
        token,
        hasOpenSession ? "check-out" : "check-in",
        evidence,
        updateToken,
      );
      const response = await getStaffAttendance(token, updateToken);
      setRecords(response.data || []);
      setSuccessMessage(`${actionLabel} successful`);
      setIsActionSheetOpen(false);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not save attendance.");
    } finally {
      setSaving(false);
    }
  }

  function renderEvidenceStatus(required: boolean, captured: boolean) {
    if (captured) return "Photo ready to upload";
    return required ? "Required for this account" : "Optional for this account";
  }

  return (
    <div className="fieldline-page">
      <FieldlineHeader />
      <main className="fieldline-main">
        <div className="fieldline-page-heading fieldline-attendance-heading">
          <div>
            <h1>Attendance</h1>
          </div>
          <span className="fieldline-record-count">{records.length} records</span>
        </div>
        <div
          className={`fieldline-attendance-reminder ${hasOpenSession ? "fieldline-attendance-reminder-open" : ""}`}
          role="status"
        >
          <Clock3 aria-hidden="true" />
          <div>
            <strong>{hasOpenSession ? "You are checked in today" : "Attendance reminder"}</strong>
            <span>
              {hasOpenSession
                ? "Remember to check out when your work is complete."
                : `You have not checked in for ${formatAttendanceDate(today)} yet.`}
            </span>
          </div>
        </div>
        {error && !isActionSheetOpen ? (
          <p className="fieldline-form-error" role="alert">
            {error}
          </p>
        ) : null}
        <section className="fieldline-attendance-list" aria-label="Attendance records">
          {loading ? (
            <p className="fieldline-loading">
              <LoaderCircle className="animate-spin" aria-hidden="true" />
              Loading attendance
            </p>
          ) : null}
          {!loading && records.length === 0 ? (
            <div className="fieldline-empty-state">
              <Clock3 aria-hidden="true" />
              <p>No attendance records yet.</p>
            </div>
          ) : null}
          {!loading
            ? records.map((record) => {
                const times = getAttendanceTimes(record);
                const evidence = getAttendanceEvidence(record);
                return (
                  <article key={record._id} className="fieldline-attendance-record">
                    <div className="fieldline-record-date">
                      <CalendarDays aria-hidden="true" />
                      <div>
                        <small>Date</small>
                        <strong>{formatAttendanceDate(record.date)}</strong>
                      </div>
                    </div>
                    <div className="fieldline-record-metric">
                      <small>Check in</small>
                      <strong>{formatAttendanceTime(times.checkIn)}</strong>
                    </div>
                    <div className="fieldline-record-metric">
                      <small>Check out</small>
                      <strong>{formatAttendanceTime(times.checkOut)}</strong>
                    </div>
                    <div className="fieldline-record-metric fieldline-record-duration">
                      <small>Duration</small>
                      <strong>{getWorkedDuration(record)}</strong>
                    </div>
                    {evidence.location || evidence.photos.length ? (
                      <div className="fieldline-record-evidence">
                        {evidence.location ? (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${evidence.location.latitude},${evidence.location.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            className="fieldline-evidence-location"
                          >
                            <MapPin aria-hidden="true" />
                            Captured location
                          </a>
                        ) : null}
                        {evidence.photos.map((photo) => (
                          <a
                            key={`${photo.label}-${photo.url}`}
                            href={photo.url}
                            target="_blank"
                            rel="noreferrer"
                            className="fieldline-evidence-photo"
                          >
                            <img src={photo.url} alt={photo.label} loading="lazy" />
                            <span>{photo.label}</span>
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </article>
                );
              })
            : null}
        </section>
      </main>
      <footer className="fieldline-attendance-footer">
        <div className="fieldline-attendance-footer-inner">
          <Button
            type="button"
            size="lg"
            variant={hasOpenSession ? "destructive" : "default"}
            className="fieldline-attendance-action"
            disabled={loading || saving}
            onClick={openActionSheet}
          >
            {saving ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
            {actionLabel}
          </Button>
          {successMessage ? (
            <p className="fieldline-attendance-success" role="status">
              <CheckCircle2 aria-hidden="true" />
              {successMessage}
            </p>
          ) : null}
        </div>
      </footer>
      <Sheet open={isActionSheetOpen} onOpenChange={setIsActionSheetOpen}>
        <SheetContent side="bottom" className="fieldline-attendance-sheet">
          <SheetHeader className="fieldline-attendance-sheet-header">
            <SheetTitle>Confirm {actionLabel.toLowerCase()}</SheetTitle>
            <SheetDescription>Evidence requirements follow your account settings.</SheetDescription>
          </SheetHeader>
          {error ? (
            <p className="fieldline-form-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="fieldline-attendance-checks">
            <Button
              type="button"
              variant={capturedLocation ? "secondary" : "outline"}
              className="fieldline-attendance-check"
              onClick={captureCurrentLocation}
            >
              <LocateFixed aria-hidden="true" />
              <span>
                <strong>
                  {capturedLocation ? "Current location captured" : "Detect current location"}
                </strong>
                <small>
                  {capturedLocation
                    ? "Device coordinates ready"
                    : attendanceRequirements.requireLocation
                      ? "Required for this account"
                      : "Optional location evidence"}
                </small>
              </span>
              {capturedLocation ? <CheckCircle2 aria-hidden="true" /> : null}
            </Button>
            <Button
              type="button"
              variant={selfieFile ? "secondary" : "outline"}
              className="fieldline-attendance-check"
              onClick={() => setCameraTarget("selfie")}
            >
              <Camera aria-hidden="true" />
              <span>
                <strong>{selfieFile ? "Selfie captured" : "Take selfie"}</strong>
                <small>
                  {renderEvidenceStatus(attendanceRequirements.requireSelfie, Boolean(selfieFile))}
                </small>
              </span>
              {selfieFile ? <CheckCircle2 aria-hidden="true" /> : null}
            </Button>
            <Button
              type="button"
              variant={sitePhotoFile ? "secondary" : "outline"}
              className="fieldline-attendance-check"
              onClick={() => setCameraTarget("sitePhoto")}
            >
              <Camera aria-hidden="true" />
              <span>
                <strong>{sitePhotoFile ? "Site photo captured" : "Take site photo"}</strong>
                <small>
                  {renderEvidenceStatus(
                    attendanceRequirements.requireSitePhoto,
                    Boolean(sitePhotoFile),
                  )}
                </small>
              </span>
              {sitePhotoFile ? <CheckCircle2 aria-hidden="true" /> : null}
            </Button>
          </div>
          <Button
            type="button"
            size="lg"
            variant={hasOpenSession ? "destructive" : "default"}
            className="fieldline-attendance-confirm"
            disabled={saving || !locationReady || !selfieReady || !sitePhotoReady}
            onClick={confirmAttendanceAction}
          >
            {saving ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
            {saving ? "Saving attendance" : `Confirm ${actionLabel.toLowerCase()}`}
          </Button>
        </SheetContent>
      </Sheet>
      <CameraCaptureSheet
        target={cameraTarget}
        open={cameraTarget !== null}
        onOpenChange={(open) => {
          if (!open) setCameraTarget(null);
        }}
        onCapture={(file) => {
          if (cameraTarget === "selfie") setSelfieFile(file);
          if (cameraTarget === "sitePhoto") setSitePhotoFile(file);
        }}
      />
    </div>
  );
}
