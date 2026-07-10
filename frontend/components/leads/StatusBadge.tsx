const STATUS_STYLES: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "bg-primary-50 text-primary-700",
  DID_NOT_CONNECT: "bg-ink-100 text-ink-700",
  BAD_LEAD: "bg-secondary-50 text-secondary-600",
  SALE_DONE: "bg-primary text-white",
  "": "bg-ink-100 text-ink-500",
};

const STATUS_LABELS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "Follow up",
  DID_NOT_CONNECT: "Did not connect",
  BAD_LEAD: "Bad lead",
  SALE_DONE: "Sale done",
  "": "Unclassified",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status] ?? STATUS_STYLES[""]}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
