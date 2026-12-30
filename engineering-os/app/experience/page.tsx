import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpen, Building2, Flag, Users } from "lucide-react";
import {
  competitions,
  internships,
  leadership,
  workshops,
  memberships,
} from "@/lib/data/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Tag } from "@/components/ui/Tag";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Experience",
  description:
    "Leadership, internships, competition results, technical workshops, and professional memberships.",
  path: "/experience",
});

/** Section wrapper with a mono eyebrow and icon, matching the case-study pages. */
function Block({
  icon: Icon,
  eyebrow,
  title,
  children,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-6">
        <p className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-copper-400">
          <Icon size={13} aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-board-50 sm:text-2xl">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

export default function ExperiencePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-28 pb-24 sm:px-6">
      <div className="mb-14">
        <SectionHeading
          as="h1"
          eyebrow="Background"
          title="Experience"
          description="Leadership, internships, competition results, and technical training — kept separate from project work so each reads for what it actually is."
        />
      </div>

      <div className="space-y-16">
        {/* ── Internships ──────────────────────────────────────── */}
        {/* "Research" was accurate while IIT Bombay was the only entry here.
            NALCO is an industrial PSU, so the eyebrow has to widen with the
            list rather than describe only its first row. */}
        <Block icon={Building2} eyebrow="Industry & research" title="Internships">
          <div className="space-y-4">
            {internships.map((role) => (
              <div key={role.organisation} className="panel p-6">
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  {/* Org and dates travel together — the dates qualify the org,
                      so they must not be separated by the flex gap when the lab
                      name wraps to its own line. */}
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-base font-semibold tracking-tight text-board-50">
                      {role.organisation}
                    </h3>
                    {role.period ? (
                      <p className="font-mono text-xs text-copper-400">{role.period}</p>
                    ) : null}
                  </div>
                  {role.lab ? (
                    <p className="font-mono text-xs text-board-500">{role.lab}</p>
                  ) : null}
                </div>

                {/* Every block below is optional. An internship that has only
                    been named yet collapses to its heading — no empty rule, no
                    bullet list with nothing in it, and crucially no invented
                    line of prose standing in for the missing detail. The
                    bottom margins live on the blocks themselves so the last
                    one present doesn't leave the card padded out underneath. */}
                {role.focus ? (
                  <p className="mb-4 text-sm font-medium text-copper-400">
                    {role.focus}
                  </p>
                ) : null}

                {role.details?.length ? (
                  <ul className="mb-5 space-y-1.5 last:mb-0">
                    {role.details.map((detail) => (
                      <li
                        key={detail}
                        className="flex items-start gap-2 text-sm leading-relaxed text-board-400"
                      >
                        <span className="mt-0.5 shrink-0 text-copper-400" aria-hidden="true">
                          →
                        </span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {role.technologies?.length ? (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    {role.technologies.map((tech) => (
                      <Tag key={tech} label={tech} variant="tech" />
                    ))}
                  </div>
                ) : null}

                {role.certificateUrl ? (
                  <a
                    href={role.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Certificate: ${role.organisation}`}
                    className="mt-3 inline-block text-sm font-medium text-copper-400 transition-colors hover:text-copper-300"
                  >
                    View certificate ↗
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </Block>

        {/* ── Leadership ───────────────────────────────────────── */}
        <Block icon={Flag} eyebrow="Team" title="Leadership">
          <div className="space-y-4">
            {leadership.map((entry) => (
              <div key={entry.role + entry.organisation} className="panel p-6">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-base font-semibold tracking-tight text-board-50">
                      {entry.role}
                    </h3>
                    <p className="font-mono text-xs text-copper-400">{entry.period}</p>
                  </div>
                  <p className="font-mono text-xs text-board-500">{entry.organisation}</p>
                </div>
                <ul className="space-y-1.5">
                  {entry.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-start gap-2 text-sm leading-relaxed text-board-400"
                    >
                      <span className="mt-0.5 shrink-0 text-copper-400" aria-hidden="true">
                        →
                      </span>
                      {detail}
                    </li>
                  ))}
                </ul>
                {entry.slug ? (
                  <Link
                    href={`/projects/${entry.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-copper-400 transition-colors hover:text-copper-300"
                  >
                    Read the project case study →
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        </Block>

        {/* ── Competitions ─────────────────────────────────────── */}
        <Block icon={Award} eyebrow="Results" title="Competitions">
          <div className="panel divide-y divide-board-800">
            {competitions.map((competition) => (
              <div
                key={competition.name}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-board-50">
                      {competition.name}
                    </p>
                    <StatusBadge status={competition.status} />
                  </div>
                  {competition.related && (
                    <p className="mt-0.5 font-mono text-xs text-board-600">
                      {competition.related}
                    </p>
                  )}
                </div>
                <p className="shrink-0 font-mono text-xs text-copper-400">
                  {competition.result}
                </p>
              </div>
            ))}
          </div>
        </Block>

        {/* ── Workshops ────────────────────────────────────────── */}
        <Block icon={BookOpen} eyebrow="Training" title="Workshops & schools">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {workshops.map((workshop) => (
              <div key={workshop.title} className="panel px-5 py-4">
                <p className="text-sm font-medium text-board-50">{workshop.title}</p>
                <p className="mt-0.5 font-mono text-xs text-board-500">
                  {workshop.host}
                  {workshop.period ? ` · ${workshop.period}` : null}
                </p>
                {workshop.certificateUrl ? (
                  <a
                    href={workshop.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Certificate: ${workshop.title}`}
                    className="mt-3 inline-block text-sm font-medium text-copper-400 transition-colors hover:text-copper-300"
                  >
                    View certificate ↗
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </Block>

        {/* ── Memberships ──────────────────────────────────────── */}
        <Block icon={Users} eyebrow="Professional" title="Memberships">
          <div className="space-y-3">
            {memberships.map((membership) => (
              <div
                key={membership.organisation}
                className="panel flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4"
              >
                <p className="text-sm font-medium text-board-50">
                  {membership.organisation}
                </p>
                <p className="font-mono text-xs text-copper-400">
                  {membership.role}
                </p>
              </div>
            ))}
          </div>
        </Block>
      </div>
    </div>
  );
}
