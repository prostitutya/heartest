import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { HeartLocket } from "@/components/locket/HeartLocket";

const LocketApp = lazy(() => import("@/components/locket/LocketApp"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Locket Heart Reactor — A core for your TON Mini App" },
      { name: "description", content: "A personalized $LOCKET holding gate that folds into your Mini App. Explore the Heart Reactor, GRAM reward demo and developer integration kit." },
      { property: "og:title", content: "Locket Heart Reactor — A core for your TON Mini App" },
      { property: "og:description", content: "A native heart for your Mini App, with $LOCKET onboarding, a lock and claim reactor, and an agent-ready integration kit." },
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
