import Link from "next/link";
import { ArrowRight, Layers, Wand2, ShieldCheck, DownloadCloud } from "lucide-react";
import { Logo } from "@/components/Logo";
import { HeroPipeline } from "@/components/landing/HeroPipeline";

const features = [
  {
    icon: Layers,
    title: "Universal CSV Understanding",
    body: "Works with any column names or formats",
  },
  {
    icon: Wand2,
    title: "AI Field Mapping",
    body: "LLM powered extraction engine",
  },
  {
    icon: ShieldCheck,
    title: "Smart Validation",
    body: "Automatically detects invalid leads",
  },
  {
    icon: DownloadCloud,
    title: "CRM Ready Export",
    body: "Clean structured data instantly",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-medium text-ink-500 sm:flex">
          <a href="#features" className="hover:text-ink">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-ink">
            How it works
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-semibold text-ink-500 hover:text-ink">
            Log in
          </Link>
          <Link href="/register" className="btn-primary">
            Start Importing Leads
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 pb-16 pt-10 text-center sm:pt-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink-100 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-primary-600">
          Turn messy lead data into CRM-ready intelligence using AI
        </span>
        <h1 className="mt-6 text-balance font-display text-4xl font-bold leading-tight text-ink sm:text-6xl">
          Your AI Assistant for Messy Lead Data
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-balance text-base text-ink-500 sm:text-lg">
          Upload any CSV from Facebook Ads, Google Ads, CRMs, Excel sheets or sales exports.
          LeadSense AI automatically understands, cleans and converts your data into CRM-ready
          leads.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link href="/register" className="btn-primary px-6 py-3 text-base">
            Start Importing Leads <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-14">
          <HeroPipeline />
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-ink">Built for real-world lead chaos</h2>
          <p className="mt-3 text-ink-500">
            Every export looks different. LeadSense AI reads the intent behind your columns, not just
            their names.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-ink">{f.title}</h3>
                <p className="mt-1.5 text-sm text-ink-500">{f.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-4xl px-6 py-16">
        <div className="card flex flex-col items-center gap-6 bg-ink px-8 py-14 text-center sm:px-16">
          <h2 className="font-display text-3xl font-bold text-white">
            Ready to stop cleaning spreadsheets by hand?
          </h2>
          <p className="max-w-xl text-ink-300">
            Create your workspace, drop in a CSV, and watch LeadSense AI turn it into structured,
            CRM-ready records in seconds.
          </p>
          <Link href="/register" className="btn-secondary px-6 py-3 text-base">
            Start Importing Leads <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-ink-100 py-8 text-center text-sm text-ink-300">
        © {new Date().getFullYear()} LeadSense AI. Built for sales teams who'd rather sell than clean spreadsheets.
      </footer>
    </div>
  );
}
