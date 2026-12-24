import type { Metadata } from "next";
import { Code2, Globe, Mail } from "lucide-react";
import { profile } from "@/lib/data/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightEffect } from "@/components/ui/SpotlightEffect";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `Contact ${profile.name} about semiconductor, embedded systems and robotics roles: email, LinkedIn and GitHub.`,
  path: "/contact",
});

/** Show the bare host + path so the displayed handle always matches the real link. */
const displayUrl = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/* The LinkedIn row is omitted while `profile.social.linkedin` is null — a
   contact page listing an address that goes nowhere is worse than one that
   lists two that work. See lib/data/profile.ts. */
const contactLinks = [
  { label: "Email", value: profile.social.email, href: `mailto:${profile.social.email}`, icon: Mail, description: "Best for project inquiries and collaboration" },
  ...(profile.social.linkedin
    ? [{ label: "LinkedIn", value: displayUrl(profile.social.linkedin), href: profile.social.linkedin, icon: Globe, description: "Professional updates and connection" }]
    : []),
  { label: "GitHub", value: displayUrl(profile.social.github), href: profile.social.github, icon: Code2, description: "Code, projects, and contributions" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 pt-28 pb-24">
      <div className="mb-12">
        <SectionHeading as="h1" eyebrow="Get in touch" title="Contact"
          description="Open to conversations about semiconductor roles, research opportunities, embedded systems, and robotics." />
      </div>
      <div className="space-y-3">
        {contactLinks.map(({ label, value, href, icon: Icon, description }) => (
          <a key={label} href={href}
            target={href.startsWith("mailto") ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="panel panel-link probe group relative isolate flex items-center gap-4 px-5 py-4">
            <SpotlightEffect />
            <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center border border-board-700 transition-colors group-hover:border-copper-600">
              <Icon size={18} className="text-board-400 group-hover:text-copper-400 transition-colors" />
            </div>
            <div className="relative z-10 min-w-0">
              <p className="text-sm font-medium text-board-50">{label}</p>
              <p className="font-mono text-xs text-copper-400 truncate">{value}</p>
              <p className="text-xs text-board-500 mt-0.5">{description}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
