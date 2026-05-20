export default function StatusBadge({ status }) {
  const map = {
    pending:  { label: "Pending",   cls: "bg-yellow-400/10 text-yellow-400 border-yellow-400/30" },
    approved: { label: "Disetujui", cls: "bg-green-400/10 text-green-400 border-green-400/30" },
    rejected: { label: "Ditolak",   cls: "bg-red-400/10 text-red-400 border-red-400/30" },
  }
  const s = map[status] || map.pending
  return <span className={`text-xs border px-2.5 py-0.5 rounded-full font-medium ${s.cls}`}>{s.label}</span>
}
