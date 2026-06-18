import { Button } from "@/components/ui/button";

type TaskFiltersProps = {
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  sort: "desc" | "asc";
  setSort: (v: "desc" | "asc") => void;
  statuses: readonly string[];
  onRefresh: () => void;
};

export function TaskFilters({
  statusFilter,
  setStatusFilter,
  sort,
  setSort,
  statuses,
  onRefresh,
}: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div>
        <div className="text-xs text-gray-500 mb-1">Status</div>
        <select
          className="border rounded px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <div className="text-xs text-gray-500 mb-1">Sort</div>
        <select
          className="border rounded px-3 py-2 text-sm"
          value={sort}
          onChange={(e) => setSort(e.target.value as "asc" | "desc")}
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </div>
      <Button variant="outline" onClick={onRefresh}>
        Refresh
      </Button>
    </div>
  );
}
