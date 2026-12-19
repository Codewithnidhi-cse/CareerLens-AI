import {
  BrainCircuit,
  ShieldCheck,
  LockKeyhole,
  Database,
  UserCheck,
  FileText,
  ChartNoAxesCombined,
  Globe,
  Trash2,
  Mail,
  ArrowLeft,
  Sparkles,
  Info
} from "lucide-react";

import "./PrivacyPolicy.css";

const sections = [
  {
    id: "collection",
    icon: Database,
    title: "Information We Collect",
    text: "CareerLens AI processes account information, uploaded resumes, job descriptions and generated analysis results to provide personalized career assessment services."
  },
  {
    id: "usage",
    icon: Sparkles,
    title: "How We Use Your Information",
    text: "Your information supports resume analysis, job matching, skill gap identification, learning roadmaps, interview preparation and saved analysis history."
  },
  {
    id: "authentication",
    icon: UserCheck,
    title: "Account & Authentication",
    text: "Users can authenticate through Google Sign-In or email authentication. CareerLens AI does not receive your Google account password."
  },
  {
    id: "security",
    icon: LockKeyhole,
    title: "Data Storage & Security",
    text: "Account information and saved analysis results are managed using Supabase. Authentication and database access controls are designed to restrict users to their own records. No online service can guarantee absolute security."
  },
  {
    id: "analytics",
    icon: ChartNoAxesCombined,
    title: "Administrative Analytics",
    text: "Administrative analytics include registered user counts, analysis counts and platform activity. Authorized infrastructure administrators may access stored information when necessary for maintenance and security."
  },
  {
    id: "services",
    icon: Globe,
    title: "Third-Party Services",
    text: "CareerLens AI uses Google authentication, Supabase and hosting infrastructure. These services process information according to their applicable privacy policies."
  },
  {
  id: "deletion",
  icon: Trash2,
  title: "Your Data & Deletion Rights",
  text: "Users can delete individual saved analyses from their Analysis History. Standard users can permanently delete their account through Account Settings. Account deletion removes the user account and its associated saved analyses from the active database. Administrator accounts require a separate deletion process. Certain information may remain temporarily in service-provider backups or operational logs, subject to applicable retention policies.",
},
  {
    id: "responsible",
    icon: ShieldCheck,
    title: "Responsible Use",
    text: "Only upload resumes you have permission to use. Avoid including unnecessary sensitive information, passwords, government identification numbers or financial details."
  },
  {
    id: "disclaimer",
    icon: Info,
    title: "AI & Career Assessment Disclaimer",
    text: "Match scores, learning roadmaps and recommendations are automated estimates for career development. They do not guarantee employment, interview selection or ATS approval."
  },
  {
    id: "contact",
    icon: Mail,
    title: "Contact & Support",
    text: "A dedicated support contact for privacy questions and data requests will be provided before public launch."
  }
];

export default function PrivacyPolicy({ onBack }) {
  return (
    <div className="privacy-page">

      <header className="privacy-header">
        <div className="privacy-brand">
          <div className="privacy-logo">
            <BrainCircuit size={28} />
          </div>

          <div>
            <h2>CareerLens <span>AI</span></h2>
            <small>CAREER INTELLIGENCE</small>
          </div>
        </div>

        <button
          className="privacy-back"
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          Back to CareerLens
        </button>
      </header>

      <main className="privacy-container">

        <section className="privacy-hero">

          <div className="privacy-hero-content">

            <div className="privacy-tag">
              <ShieldCheck size={16} />
              PRIVACY & TRUST
            </div>

            <h1>
              Your data.
              <br />
              <span>Your control.</span>
            </h1>

            <p>
              Transparency matters. Learn how CareerLens AI
              processes your information and manages your
              personal career workspace.
            </p>

            <div className="privacy-meta">
              <FileText size={16} />
              Privacy Policy · Draft v1.0
            </div>

          </div>

          <div className="privacy-hero-icon">
            <ShieldCheck size={125} strokeWidth={1.3} />
          </div>

        </section>

        <section className="privacy-highlights">

          <div className="privacy-highlight">
            <div className="privacy-icon purple">
              <LockKeyhole size={24} />
            </div>
            <h3>Private Workspace</h3>
            <p>Individual account access controls.</p>
          </div>

          <div className="privacy-highlight">
            <div className="privacy-icon blue">
              <UserCheck size={24} />
            </div>
            <h3>Account Authentication</h3>
            <p>Google and email sign-in options.</p>
          </div>

          <div className="privacy-highlight">
            <div className="privacy-icon green">
              <Database size={24} />
            </div>
            <h3>Data Management</h3>
            <p>Manage your saved analysis history.</p>
          </div>

        </section>

        <div className="privacy-layout">

          <aside className="privacy-sidebar">
            <h4>ON THIS PAGE</h4>

            {sections.map((section, index) => (
              <a
                key={section.id}
                href={`#${section.id}`}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                {section.title}
              </a>
            ))}
          </aside>

          <div className="privacy-content">

            <div className="privacy-content-heading">
              <h2>Privacy Policy</h2>
              <p>
                Understanding your privacy and information.
              </p>
            </div>

            {sections.map((section, index) => {
              const Icon = section.icon;

              return (
                <section
                  key={section.id}
                  id={section.id}
                  className="privacy-section"
                >
                  <div className="privacy-section-icon">
                    <Icon size={22} />
                  </div>

                  <div>
                    <h3>
                      {index + 1}. {section.title}
                    </h3>

                    <p>{section.text}</p>
                  </div>
                </section>
              );
            })}

          </div>
        </div>

        <footer className="privacy-footer">
          <BrainCircuit size={23} />
          <p>
            CareerLens AI · Privacy & Responsible AI
          </p>
          <small>Privacy Policy — Pre-launch draft</small>
        </footer>

      </main>
    </div>
  );
}