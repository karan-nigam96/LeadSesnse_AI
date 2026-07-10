"use client";

import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { useAuthStore } from "@/lib/store/auth";

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div>
      <Topbar title="Settings" subtitle="Manage your account and workspace preferences." />
      <div className="max-w-2xl p-8">
        <div className="card p-6">
          <h2 className="font-display text-base font-semibold text-ink">Profile</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Name</label>
              <input className="input-field" defaultValue={user?.name} readOnly />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Email</label>
              <input className="input-field" defaultValue={user?.email} readOnly />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Company</label>
              <input className="input-field" defaultValue={user?.company} readOnly />
            </div>
          </div>
        </div>

        <div className="card mt-6 flex items-center justify-between p-6">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">Dark mode</h2>
            <p className="mt-1 text-sm text-ink-500">Switch the dashboard to a low-light theme.</p>
          </div>
          <button
            onClick={() => setDarkMode((d) => !d)}
            className={`relative h-6 w-11 rounded-full transition ${darkMode ? "bg-primary" : "bg-ink-100"}`}
            aria-pressed={darkMode}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                darkMode ? "left-5" : "left-0.5"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
