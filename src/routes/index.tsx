import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { HeartLocket } from "@/components/locket/HeartLocket";

const LocketApp = lazy(() => import("@/components/locket/LocketApp"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Locket Heart — Lock $LOCKET, earn GRAM" },
      { name: "description", content: "We need people with HEART. Lock $LOCKET on TON, earn pure GRAM, withdraw anytime." },
      { property: "og:title", content: "Locket Heart — Lock $LOCKET, earn GRAM" },
      { property: "og:description", content: "We need people with HEART. Lock $LOCKET on TON, earn pure GRAM, withdraw anytime." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Splash() {
  return <div className="flex min-h-dvh items-center justify-center"><HeartLocket size={240} /></div>;
}

function Index() {
  return (
    <ClientOnly fallback={<Splash />}>
      <Suspense fallback={<Splash />}><LocketApp /></Suspense>
    </ClientOnly>
  );
}
