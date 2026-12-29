import Link from "next/link";
import {
  Camera,
  CloudOff,
  ListChecks,
  Map,
  ShieldCheck,
  ThumbsUp,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import DarkModeToggle from "@/components/DarkModeToggle";
import { Logo } from "@/components/Logo";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Feature = { icon: LucideIcon; title: string; text: string };

const residentFeatures: Feature[] = [
  {
    icon: Camera,
    title: "Photo and location",
    text: "Report a problem from the phone app with a picture and its GPS position. An AI check looks at the photo before the report is filed.",
  },
  {
    icon: ThumbsUp,
    title: "Me too",
    text: "If a neighbour has already reported it, add your support instead of filing a duplicate.",
  },
  {
    icon: CloudOff,
    title: "Weak signal",
    text: "A report made without a connection waits on the phone and is sent later.",
  },
];

const staffFeatures: Feature[] = [
  {
    icon: ListChecks,
    title: "One queue of reports",
    text: "See new reports, change their status, assign them and leave comments.",
  },
  {
    icon: Map,
    title: "Live map",
    text: "View reports by location and filter them by status and category.",
  },
  {
    icon: ShieldCheck,
    title: "Staff-only access",
    text: "Only accounts registered as staff can open the dashboard. The database enforces the same rule.",
  },
];

const steps = [
  {
    status: "submitted",
    title: "A resident reports it",
    text: "The report arrives with a photo, location and category.",
  },
  {
    status: "in_progress",
    title: "Staff take it on",
    text: "An officer assigns the report and marks it in progress.",
  },
  {
    status: "resolved",
    title: "Staff mark it resolved",
    text: "The resident can see the current status in the app.",
  },
];

const planned = [
  "Staff add an after photo, checked against the report location.",
  "The reporter and neighbours confirm or reject the fix. A rejected fix reopens the report.",
  "Public figures by area that count verified, unverified and reopened reports separately.",
  "Voice reporting in local languages.",
];

const navLinks = [
  { href: "#residents", label: "For residents" },
  { href: "#staff", label: "For staff" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#planned", label: "What's next" },
];

function SectionHeading({ title, text }: { title: string; text: string }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-muted">{text}</p>
    </div>
  );
}

function FeatureGrid({ features }: { features: Feature[] }) {
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-3">
      {features.map(({ icon: Icon, title, text }) => (
        <Card key={title} className="p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <h3 className="mt-4 font-semibold text-ink">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
        </Card>
      ))}
    </div>
  );
}

const container = "mx-auto max-w-6xl px-4 sm:px-6";

export default function Home() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div
          className={`${container} flex h-16 items-center justify-between gap-4`}
        >
          <Link href="/" aria-label="CivicApp home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-ink">
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <DarkModeToggle />
            <Link href="/login" className={buttonClasses("default")}>
              Staff sign in
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="bg-deep">
          <div
            className={`${container} grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.2fr_1fr]`}
          >
            <div>
              <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-on-deep sm:text-5xl sm:leading-[1.12]">
                Report local problems. Follow them until they are{" "}
                <span className="text-accent">dealt with.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-on-deep-muted">
                Residents report potholes, water leaks, broken street lights and
                waste from the CivicApp phone app. Municipal staff manage those
                reports here.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-on-deep px-6 text-sm font-semibold text-deep transition-colors hover:bg-white"
                >
                  Open staff dashboard
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-on-deep-muted/40 px-6 text-sm font-semibold text-on-deep transition-colors hover:bg-white/10"
                >
                  How it works
                </a>
              </div>
            </div>

            <Card className="p-6">
              <h2 className="font-semibold text-ink">A report's status</h2>
              <ol className="mt-5 space-y-5">
                {steps.map((step) => (
                  <li key={step.status} className="border-l-2 border-line pl-4">
                    <StatusBadge status={step.status} />
                    <p className="mt-1.5 text-sm text-muted">{step.text}</p>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </section>

        <section id="residents" className={`${container} scroll-mt-20 py-16`}>
          <SectionHeading
            title="For residents"
            text="Reporting takes a photo and a few details, from where the problem is."
          />
          <FeatureGrid features={residentFeatures} />
        </section>

        <section
          id="staff"
          className="scroll-mt-16 border-y border-line bg-surface py-16"
        >
          <div className={container}>
            <SectionHeading
              title="For municipal staff"
              text="A web dashboard for working through what residents have reported."
            />
            <FeatureGrid features={staffFeatures} />
          </div>
        </section>

        <section id="how-it-works" className={`${container} scroll-mt-20 py-16`}>
          <SectionHeading
            title="How a report moves"
            text="Each report has one status that residents and staff both see."
          />
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-xl border border-line bg-surface p-6"
              >
                <span className="text-sm font-semibold text-primary">
                  Step {index + 1}
                </span>
                <h3 className="mt-2 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="planned" className={`${container} scroll-mt-20 pb-20`}>
          <Card className="p-6 sm:p-8">
            <Badge tone="info">Planned, not yet available</Badge>
            <div className="mt-4 flex items-start gap-3">
              <UserCheck
                className="mt-1 h-6 w-6 shrink-0 text-primary"
                aria-hidden
              />
              <SectionHeading
                title="Fixed only when residents say so"
                text="The next goal is to let the people who live near a problem check the repair."
              />
            </div>
            <ul className="mt-6 grid list-disc gap-3 pl-5 text-sm leading-6 text-muted sm:grid-cols-2 sm:gap-x-10">
              {planned.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div
          className={`${container} flex flex-col items-center justify-between gap-4 py-8 sm:flex-row`}
        >
          <Logo />
          <p className="text-sm text-faint">
            Civic issue reporting for residents and municipal staff.
          </p>
        </div>
      </footer>
    </div>
  );
}
