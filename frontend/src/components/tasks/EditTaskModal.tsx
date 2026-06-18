import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TaskStatus } from "@/types/task";

type EditTaskModalProps = {
  open: boolean;
  onClose: () => void;
  editTitle: string;
  setEditTitle: (v: string) => void;
  editDesc: string;
  setEditDesc: (v: string) => void;
  editStatus: TaskStatus;
  setEditStatus: (v: TaskStatus) => void;
  onSave: () => void;
  isPending: boolean;
  statuses: readonly TaskStatus[];
};

export function EditTaskModal({
  open,
  onClose,
  editTitle,
  setEditTitle,
  editDesc,
  setEditDesc,
  editStatus,
  setEditStatus,
  onSave,
  isPending,
  statuses,
}: EditTaskModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6 space-y-4">
        <div className="font-semibold text-lg">Edit Task</div>
        <div>
          <label className="text-sm">Title</label>
          <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Description</label>
          <Input value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Status</label>
          <select
            className="border rounded w-full px-3 py-2 text-sm"
            value={editStatus}
            onChange={(e) => setEditStatus(e.target.value as TaskStatus)}
          >
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave} disabled={isPending}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
