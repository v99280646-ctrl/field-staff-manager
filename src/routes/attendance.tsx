import { createFileRoute } from "@tanstack/react-router";

import { FieldlineAttendance, FieldlineSignIn } from "@/components/fieldline-app";
import { useFieldlineSession } from "@/components/fieldline-session";

export const Route = createFileRoute("/attendance")({
  head: () => ({
    meta: [
      { title: "Attendance | Fieldline" },
      {
        name: "description",
        content:
          "Review Fieldline attendance dates, check-in and checkout times, and shift durations.",
      },
      { property: "og:title", content: "Attendance | Fieldline" },
      {
        property: "og:description",
        content:
          "Review Fieldline attendance dates, check-in and checkout times, and shift durations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AttendancePage,
});

function AttendancePage() {
  const { isSignedIn, isReady } = useFieldlineSession();
  if (!isReady)
    return (
      <main className="fieldline-auth-page" aria-busy="true">
        Loading staff session
      </main>
    );
  return isSignedIn ? <FieldlineAttendance /> : <FieldlineSignIn />;
}
