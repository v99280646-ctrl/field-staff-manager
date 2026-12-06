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
  Factory,
  LogOut,
  MapPin,
  Menu,
  LocateFixed,
  List,
  Map as MapIcon,
  Navigation,
  Package,
  Search,
  ShoppingBasket,
  Eye,
  EyeOff,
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
import {
  ATTENDANCE_RECORDS,
  FIELD_JOBS,
  distanceInKilometers,
  sortJobsByProximity,
  type FieldJob,
} from "@/lib/fieldline-data";
import { useFieldlineSession } from "@/components/fieldline-session";
import "leaflet/dist/leaflet.css";

const signInSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(8)
    .max(20)
    .regex(/^\+?[0-9\s()-]+$/)
    .refine((value) => {
      const digitCount = value.replace(/\D/g, "").length;
      return digitCount >= 8 && digitCount <= 15;
    }),
  password: z.string().min(6).max(80),
});

export function FieldlineSignIn() {
  const { signIn } = useFieldlineSession();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = signInSchema.safeParse({ phone, password });
    if (!result.success) {
      setError("Enter a valid phone number and a password of at least six characters.");
      return;
    }

    setError("");
    signIn();
    void navigate({ to: "/" });
  }

  return (
    <main className="fieldline-auth-page">
      <section className="fieldline-auth-content" aria-labelledby="signin-title">
        <div className="fieldline-auth-brand">
          <div className="fieldline-mark" aria-hidden="true">F</div>
          <div>
            <p className="fieldline-brand-name">Fieldline</p>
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
            <label htmlFor="employee-phone">Phone number</label>
            <Input
              id="employee-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Enter your phone number"
              maxLength={20}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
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
                maxLength={80}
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
          {error ? <p id="signin-error" className="fieldline-form-error" role="alert">{error}</p> : null}
          <Button type="submit" className="fieldline-signin-button">
            Sign in <ArrowRight aria-hidden="true" />
          </Button>
        </form>

        <div className="fieldline-demo-note">
          <span className="fieldline-demo-dot" />
          <span>Demo workspace · No credentials are saved</span>
        </div>
      </section>
      <div className="fieldline-auth-footer">GREEN FIELD · EMPLOYEE OPERATIONS</div>
    </main>
  );
}

export function FieldlineHeader() {
  const { signOut, locationStatus } = useFieldlineSession();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    void navigate({ to: "/", replace: true });
  }

  return (
    <header className="fieldline-header">
      <div className="fieldline-header-inner">
        <div className="fieldline-employee">
          <div className="fieldline-avatar" aria-hidden="true">R</div>
          <div className="fieldline-employee-copy">
            <p className="fieldline-greeting">Hello, Ramesh</p>
            <p className="fieldline-role">{locationStatus === "ready" ? "Current location" : "Location unavailable"}</p>
          </div>
        </div>
        <div className="fieldline-header-actions">
          <Sheet>
            <SheetTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="fieldline-menu-button" aria-label="Open menu">
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="fieldline-menu-sheet">
              <SheetHeader className="fieldline-menu-sheet-header">
                <SheetTitle>Fieldline</SheetTitle>
              </SheetHeader>
              <nav className="fieldline-menu-nav" aria-label="Main navigation">
                <SheetClose asChild>
                  <Link to="/" className="fieldline-menu-link"><BriefcaseBusiness aria-hidden="true" />Jobs</Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link to="/attendance" className="fieldline-menu-link"><Clock3 aria-hidden="true" />Attendance</Link>
                </SheetClose>
                <SheetClose asChild>
                  <button type="button" onClick={handleLogout} className="fieldline-menu-link fieldline-logout-item">
                    <LogOut aria-hidden="true" />Logout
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

function JobCard({ job, onSelect }: { job: FieldJob; onSelect: (job: FieldJob) => void }) {
  const { location } = useFieldlineSession();
  const distance = location ? distanceInKilometers(location, job.coordinates) : null;
  const JobIcon = job.category === "Industrial" ? Factory : ShoppingBasket;

  return (
    <article
      className="fieldline-job-card"
      role="button"
      tabIndex={0}
      onClick={() => onSelect(job)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onSelect(job);
      }}
    >
      <div className="fieldline-job-main">
        <div className={`fieldline-job-icon fieldline-job-icon-${job.category.toLowerCase()}`}>
          <JobIcon aria-hidden="true" />
        </div>
        <div className="fieldline-job-heading">
          <h2>{job.customer}</h2>
          <p className="fieldline-job-location">
            <MapPin aria-hidden="true" />
            <span>{job.location}</span>
          </p>
        </div>
        <div className="fieldline-job-side">
          <span className={`fieldline-job-status fieldline-status-${job.status.toLowerCase()}`}>{job.status}</span>
          <span className="fieldline-job-distance">{distance === null ? "Distance pending" : formatDistance(distance)}</span>
        </div>
      </div>
      <div className="fieldline-job-details">
        <div className="fieldline-job-detail">
          <Package aria-hidden="true" />
          <span><small>Qty</small><strong>{job.quantity}</strong></span>
        </div>
        <div className="fieldline-job-detail">
          <CalendarDays aria-hidden="true" />
          <span><small>Date</small><strong>{job.date}</strong></span>
        </div>
        <div className="fieldline-job-detail">
          <Clock3 aria-hidden="true" />
          <span><small>Time</small><strong>{job.time}</strong></span>
        </div>
      </div>
    </article>
  );
}

function JobActionSheet({
  job,
  jobStarted,
  open,
  onOpenChange,
  onJobStarted,
  onViewDetails,
}: {
  job: FieldJob | null;
  jobStarted: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJobStarted: () => void;
  onViewDetails: () => void;
}) {
  const [startedSuccessfully, setStartedSuccessfully] = useState(false);

  if (!job) return null;

  function handleJobStarted() {
    onJobStarted();
    setStartedSuccessfully(true);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="fieldline-job-action-sheet">
        <SheetHeader className="fieldline-job-sheet-header">
          <SheetTitle>{job.customer}</SheetTitle>
        </SheetHeader>
        {startedSuccessfully ? (
          <div className="fieldline-job-start-success" role="status">
            <CheckCircle2 aria-hidden="true" />
            <strong>Job started successfully</strong>
            <span>Current location detected</span>
            <Button type="button" size="lg" className="fieldline-job-action-button" onClick={onViewDetails}>Update job</Button>
          </div>
        ) : (
          <div className="fieldline-job-action-list">
            {jobStarted ? (
              <Button type="button" size="lg" className="fieldline-job-action-button" onClick={onViewDetails}>Update job</Button>
            ) : (
              <Button type="button" size="lg" className="fieldline-job-action-button" onClick={handleJobStarted}>Job started</Button>
            )}
            <Button type="button" size="lg" variant="outline" className="fieldline-job-action-button fieldline-job-action-button-inactive" onClick={onViewDetails}>View details</Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function JobDetailSheet({
  job,
  distance,
  open,
  showPaymentActions,
  onOpenChange,
}: {
  job: FieldJob | null;
  distance: number | null;
  open: boolean;
  showPaymentActions: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [status, setStatus] = useState<FieldJob["status"]>(job?.status ?? "Assigned");
  const [additionalChargeTitle, setAdditionalChargeTitle] = useState("Travel charge");
  const [additionalCharge, setAdditionalCharge] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [amountEntered, setAmountEntered] = useState("0");
  const [updated, setUpdated] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"Paid" | "Pending">("Pending");

  if (!job) return null;

  const price = job.category === "Industrial" ? 1800 : 950;
  const subtotal = job.quantity * price;
  const total = Math.max(0, subtotal + Number(additionalCharge || 0) - Number(discount || 0));
  const balanceDue = Math.max(0, total - Number(amountEntered || 0));
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${job.coordinates.latitude},${job.coordinates.longitude}`;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="fieldline-job-sheet">
        <SheetHeader className="fieldline-job-sheet-header">
          <SheetTitle>{job.customer}</SheetTitle>
        </SheetHeader>
        <div className="fieldline-job-sheet-body">
          <div className="fieldline-job-status-grid">
            <div><small>Job</small><strong className={`fieldline-job-status fieldline-status-${status.toLowerCase()}`}>{status}</strong></div>
            <div><small>Payment</small><strong>{paymentStatus}</strong></div>
          </div>
          <div className="fieldline-job-sheet-location">
            <div>
              <strong>{job.location}</strong>
              <span>{distance === null ? "Distance pending" : formatDistance(distance)}</span>
            </div>
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="fieldline-map-link" aria-label={`Navigate to ${job.location}`}>
              <Navigation aria-hidden="true" />
            </a>
          </div>
          <section className="fieldline-job-sheet-section" aria-labelledby="deliverables-title">
            <h3 id="deliverables-title">Deliverables</h3>
            <div className="fieldline-job-line-item fieldline-job-line-heading"><span>Title</span><span>Qty</span><span>Price</span></div>
            <div className="fieldline-job-line-item"><strong>{job.category} order</strong><span>{job.quantity}</span><span>₹{price.toLocaleString("en-IN")}</span></div>
            <div className="fieldline-job-total"><span>Subtotal</span><strong>₹{subtotal.toLocaleString("en-IN")}</strong></div>
          </section>
          <div className="fieldline-job-note">
            <span>Note</span>
            <p>Confirm delivery at the assigned location.</p>
          </div>
          <section className="fieldline-job-sheet-section" aria-labelledby="charges-title">
            <h3 id="charges-title">Additional charge</h3>
            <div className="fieldline-job-form-grid">
              <label className="fieldline-job-field"><span>Title</span><Input value={additionalChargeTitle} onChange={(event) => setAdditionalChargeTitle(event.target.value)} /></label>
              <label className="fieldline-job-field"><span>Amount</span><Input type="number" min="0" value={additionalCharge} onChange={(event) => setAdditionalCharge(event.target.value)} /></label>
            </div>
          </section>
          <div className="fieldline-job-total fieldline-job-grand-total"><span>Total amount</span><strong>₹{total.toLocaleString("en-IN")}</strong></div>
          <div className="fieldline-job-total fieldline-job-balance"><span>Balance due</span><strong>₹{balanceDue.toLocaleString("en-IN")}</strong></div>
          {balanceDue > 0 ? (
            <label className="fieldline-job-field fieldline-job-balance-field">
              <span>Enter amount</span>
              <Input type="number" min="0" max={total} placeholder="Enter amount" value={amountEntered} onChange={(event) => setAmountEntered(event.target.value)} />
            </label>
          ) : null}
          <label className="fieldline-job-field"><span>Discount</span><Input type="number" min="0" value={discount} onChange={(event) => setDiscount(event.target.value)} /></label>
          <label className="fieldline-job-field"><span>Job</span><select value={status} onChange={(event) => setStatus(event.target.value as FieldJob["status"])}><option value="Assigned">Assigned</option><option value="Pending">Pending</option></select></label>
        </div>
        {showPaymentActions ? (
          <div className="fieldline-job-sheet-footer">
            <div className="fieldline-job-payment-actions">
              <Button type="button" size="lg" variant="default" className="fieldline-job-payment-button" onClick={() => { setPaymentStatus("Paid"); setUpdated(true); }}>Paid</Button>
              <Button type="button" size="lg" variant="outline" className="fieldline-job-payment-button fieldline-job-action-button-inactive" onClick={() => { setPaymentStatus("Pending"); setUpdated(true); }}>Pending</Button>
            </div>
            {updated ? <p className="fieldline-job-update-success" role="status"><CheckCircle2 aria-hidden="true" />Payment status updated</p> : null}
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function JobMap({ jobs, location }: { jobs: FieldJob[]; location: { latitude: number; longitude: number } | null }) {
  const mapElement = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    void import("leaflet").then((leaflet) => {
      if (cancelled || !mapElement.current) return;

      const center = location ?? jobs[0]?.coordinates ?? { latitude: 19.076, longitude: 72.8777 };
      map = leaflet.map(mapElement.current, { zoomControl: false }).setView([center.latitude, center.longitude], location ? 13 : 5);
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
      jobs.forEach((job) => {
        const point: [number, number] = [job.coordinates.latitude, job.coordinates.longitude];
        leaflet
          .circleMarker(point, {
            radius: 9,
            color: "#ffffff",
            weight: 2,
            fillColor: job.status === "Assigned" ? "#238b57" : "#d18b28",
            fillOpacity: 1,
          })
          .bindPopup(`<strong>${job.customer}</strong><br />${job.location}<br />${job.status}`)
          .addTo(map!);
        bounds.extend(point);
      });

      if (!location && jobs.length > 1) map.fitBounds(bounds, { padding: [28, 28] });
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [jobs, location]);

  return (
    <section className="fieldline-job-map-section" aria-label="Jobs map">
      <div ref={mapElement} className="fieldline-job-map" />
      <p className="fieldline-map-caption">{jobs.length} order{jobs.length === 1 ? "" : "s"} shown on the map</p>
    </section>
  );
}

export function FieldlineJobs() {
  const { location, refreshLocation } = useFieldlineSession();
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [selectedJob, setSelectedJob] = useState<FieldJob | null>(null);
  const [jobModalMode, setJobModalMode] = useState<"actions" | "details" | null>(null);
  const [showPaymentActions, setShowPaymentActions] = useState(false);
  const [startedJobs, setStartedJobs] = useState<Record<string, boolean>>({});
  const sortedJobs = useMemo(
    () => sortJobsByProximity(FIELD_JOBS, location),
    [location],
  );
  const filteredJobs = useMemo(() => {
    const query = search.trim().slice(0, 80).toLocaleLowerCase();
    if (!query) return sortedJobs;
    return sortedJobs.filter((job) => `${job.customer} ${job.location} ${job.status}`.toLocaleLowerCase().includes(query));
  }, [search, sortedJobs]);

  return (
    <div className={`fieldline-page fieldline-jobs-page ${viewMode === "map" ? "fieldline-map-mode" : ""}`}>
      <FieldlineHeader />
      <main className="fieldline-main">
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

        {viewMode === "map" ? <JobMap jobs={filteredJobs} location={location} /> : (
          <section className="fieldline-jobs-list" aria-label="Nearby jobs">
            {filteredJobs.length ? filteredJobs.map((job) => <JobCard key={job.id} job={job} onSelect={(selected) => { setSelectedJob(selected); setShowPaymentActions(false); setJobModalMode("actions"); }} />) : (
              <div className="fieldline-empty-state">
                <Search aria-hidden="true" />
                <p>No jobs match your search.</p>
              </div>
            )}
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
            <List aria-hidden="true" />List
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
            <MapIcon aria-hidden="true" />Map
          </Button>
        </div>
      </footer>
      <JobActionSheet
        job={selectedJob}
        jobStarted={selectedJob ? Boolean(startedJobs[selectedJob.id]) : false}
        open={jobModalMode === "actions"}
        onOpenChange={(open) => {
          if (!open) { setSelectedJob(null); setJobModalMode(null); }
        }}
        onJobStarted={() => {
          refreshLocation();
          if (selectedJob) setStartedJobs((jobs) => ({ ...jobs, [selectedJob.id]: true }));
        }}
        onViewDetails={() => { setShowPaymentActions(Boolean(selectedJob && startedJobs[selectedJob.id])); setJobModalMode("details"); }}
      />
      <JobDetailSheet
        job={selectedJob}
        distance={selectedJob && location ? distanceInKilometers(location, selectedJob.coordinates) : null}
        open={jobModalMode === "details"}
        showPaymentActions={showPaymentActions}
        onOpenChange={(open) => {
          if (!open) { setSelectedJob(null); setJobModalMode(null); }
        }}
      />
    </div>
  );
}

export function FieldlineAttendance() {
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const [locationDetected, setLocationDetected] = useState(false);
  const [selfieCaptured, setSelfieCaptured] = useState(false);
  const [sitePhotoCaptured, setSitePhotoCaptured] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const actionLabel = isCheckedIn ? "Check out" : "Check in";

  function openActionSheet() {
    setSuccessMessage("");
    setLocationDetected(false);
    setSelfieCaptured(false);
    setSitePhotoCaptured(false);
    setIsActionSheetOpen(true);
  }

  function confirmAttendanceAction() {
    setIsCheckedIn((checkedIn) => !checkedIn);
    setIsActionSheetOpen(false);
    setSuccessMessage(`${actionLabel} successful`);
  }

  return (
    <div className="fieldline-page">
      <FieldlineHeader />
      <main className="fieldline-main">
        <div className="fieldline-page-heading fieldline-attendance-heading">
          <div>
            <h1>Attendance</h1>
          </div>
          <span className="fieldline-record-count">{ATTENDANCE_RECORDS.length} records</span>
        </div>
        <section className="fieldline-attendance-list" aria-label="Attendance records">
          {ATTENDANCE_RECORDS.map((record) => (
            <article key={record.date} className="fieldline-attendance-record">
              <div className="fieldline-record-date">
                <CalendarDays aria-hidden="true" />
                <div><small>Date</small><strong>{record.date}</strong></div>
              </div>
              <div className="fieldline-record-metric"><small>Check in</small><strong>{record.checkIn}</strong></div>
              <div className="fieldline-record-metric"><small>Check out</small><strong>{record.checkOut}</strong></div>
              <div className="fieldline-record-metric fieldline-record-duration"><small>Duration</small><strong>{record.duration}</strong></div>
            </article>
          ))}
        </section>
      </main>
      <footer className="fieldline-attendance-footer">
        <div className="fieldline-attendance-footer-inner">
          <Button
            type="button"
            size="lg"
            variant={isCheckedIn ? "destructive" : "default"}
            className="fieldline-attendance-action"
            onClick={openActionSheet}
          >
            {actionLabel}
          </Button>
          {successMessage ? <p className="fieldline-attendance-success" role="status"><CheckCircle2 aria-hidden="true" />{successMessage}</p> : null}
        </div>
      </footer>
      <Sheet open={isActionSheetOpen} onOpenChange={setIsActionSheetOpen}>
        <SheetContent side="bottom" className="fieldline-attendance-sheet">
          <SheetHeader className="fieldline-attendance-sheet-header">
            <SheetTitle>Confirm {actionLabel.toLowerCase()}</SheetTitle>
            <SheetDescription>Complete all three checks before confirming your attendance.</SheetDescription>
          </SheetHeader>
          <div className="fieldline-attendance-checks">
            <Button
              type="button"
              variant={locationDetected ? "secondary" : "outline"}
              className="fieldline-attendance-check"
              onClick={() => setLocationDetected(true)}
            >
              <LocateFixed aria-hidden="true" />
              <span><strong>{locationDetected ? "Current location detected" : "Detect current location"}</strong><small>{locationDetected ? "Location ready" : "Use your device location"}</small></span>
              {locationDetected ? <CheckCircle2 aria-hidden="true" /> : null}
            </Button>
            <Button
              type="button"
              variant={selfieCaptured ? "secondary" : "outline"}
              className="fieldline-attendance-check"
              onClick={() => setSelfieCaptured(true)}
            >
              <Camera aria-hidden="true" />
              <span><strong>{selfieCaptured ? "Selfie captured" : "Take selfie"}</strong><small>{selfieCaptured ? "Ready to submit" : "Capture your attendance selfie"}</small></span>
              {selfieCaptured ? <CheckCircle2 aria-hidden="true" /> : null}
            </Button>
            <Button
              type="button"
              variant={sitePhotoCaptured ? "secondary" : "outline"}
              className="fieldline-attendance-check"
              onClick={() => setSitePhotoCaptured(true)}
            >
              <Camera aria-hidden="true" />
              <span><strong>{sitePhotoCaptured ? "Site photo captured" : "Take site photo"}</strong><small>{sitePhotoCaptured ? "Ready to submit" : "Capture the work site"}</small></span>
              {sitePhotoCaptured ? <CheckCircle2 aria-hidden="true" /> : null}
            </Button>
          </div>
          <Button
            type="button"
            size="lg"
            variant={isCheckedIn ? "destructive" : "default"}
            className="fieldline-attendance-confirm"
            disabled={!locationDetected || !selfieCaptured || !sitePhotoCaptured}
            onClick={confirmAttendanceAction}
          >
            Confirm {actionLabel.toLowerCase()}
          </Button>
        </SheetContent>
      </Sheet>
    </div>
  );
}
