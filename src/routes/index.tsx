import { createFileRoute } from "@tanstack/react-router";
import { FieldlineJobs, FieldlineSignIn } from "@/components/fieldline-app";
import { useFieldlineSession } from "@/components/fieldline-session";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Jobs | Fieldline" },
      {
        name: "description",
        content: "View Green Field assignments ordered by your current location.",
      },
      { property: "og:title", content: "Jobs | Fieldline" },
      {
        property: "og:description",
        content: "View Green Field assignments ordered by your current location.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { isSignedIn, isReady } = useFieldlineSession();
  if (!isReady)
    return (
      <main className="fieldline-auth-page" aria-busy="true">
        Loading staff session
      </main>
    );
  return isSignedIn ? <FieldlineJobs /> : <FieldlineSignIn />;
}
