"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from "@tanstack/react-table";
import { Search, Download, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import Papa from "papaparse";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatusBadge } from "@/components/leads/StatusBadge";
import { api } from "@/lib/api";
import type { Lead } from "@/lib/types";
import { CRM_STATUS_OPTIONS } from "@/lib/types";

const columnHelper = createColumnHelper<Lead>();

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/leads", {
        params: { page, limit: 25, search, status },
      });
      setLeads(data.leads);
      setTotalPages(data.pagination.totalPages || 1);
      setTotal(data.pagination.total || 0);
    } catch {
      setLeads([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  async function handleDelete(id: string) {
    await api.delete(`/leads/${id}`);
    fetchLeads();
  }

  function handleExport() {
    const csv = Papa.unparse(
      leads.map((l) => ({
        Name: l.name,
        Email: l.email,
        Phone: `${l.countryCode} ${l.phone}`.trim(),
        Company: l.company,
        Status: l.status,
        Created: new Date(l.createdAt).toLocaleDateString(),
      }))
    );
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leadsense-leads-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: "Name",
        cell: (info) => <span className="font-medium text-ink">{info.getValue() || "—"}</span>,
      }),
      columnHelper.accessor("email", {
        header: "Email",
        cell: (info) => info.getValue() || <span className="text-ink-300">—</span>,
      }),
      columnHelper.accessor("phone", {
        header: "Phone",
        cell: (info) => {
          const row = info.row.original;
          return row.phone ? `${row.countryCode} ${row.phone}` : <span className="text-ink-300">—</span>;
        },
      }),
      columnHelper.accessor("company", {
        header: "Company",
        cell: (info) => info.getValue() || <span className="text-ink-300">—</span>,
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => <StatusBadge status={info.getValue()} />,
      }),
      columnHelper.accessor("createdAt", {
        header: "Created",
        cell: (info) => new Date(info.getValue()).toLocaleDateString(),
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: (info) => (
          <button
            onClick={() => handleDelete(info.row.original._id)}
            className="rounded-lg p-1.5 text-ink-300 hover:bg-secondary-50 hover:text-secondary-600"
            aria-label="Delete lead"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ),
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [leads]
  );

  const table = useReactTable({ data: leads, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div>
      <Topbar title="Manage Leads" subtitle="Review, qualify, and export your CRM-ready leads." />
      <div className="p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
              <input
                className="input-field w-64 pl-9"
                placeholder="Search name, email, company..."
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
              />
            </div>
            <select
              className="input-field w-48"
              value={status}
              onChange={(e) => {
                setPage(1);
                setStatus(e.target.value);
              }}
            >
              <option value="">All statuses</option>
              {CRM_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <button onClick={handleExport} className="btn-outline">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-sm">
              <thead className="bg-canvas">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th
                        key={header.id}
                        className="whitespace-nowrap border-b border-ink-100 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-500"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={columns.length} className="px-4 py-10 text-center text-ink-300">
                      Loading leads…
                    </td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="px-4 py-10 text-center text-ink-300">
                      No leads yet. Import a CSV to get started.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="border-b border-ink-100 last:border-0 hover:bg-canvas/60">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="whitespace-nowrap px-4 py-3 text-ink-700">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-ink-100 px-4 py-3 text-sm text-ink-500">
            <span>
              Showing page {page} of {totalPages} • {total} leads
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-ink-100 p-2 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-ink-100 p-2 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
