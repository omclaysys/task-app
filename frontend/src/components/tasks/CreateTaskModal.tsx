import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type CreateTaskModalProps = {
  open: boolean;
  onClose: () => void;
  newTitle: string;
  setNewTitle: (v: string) => void;
  newDesc: string;
  setNewDesc: (v: string) => void;
  onCreate: () => void;
  isPending: boolean;
};

export function CreateTaskModal({
  open,
  onClose,
  newTitle,
  setNewTitle,
  newDesc,
  setNewDesc,
  onCreate,
  isPending,
}: CreateTaskModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6 space-y-4">
        <div className="font-semibold text-lg">New Task</div>
        <div>
          <label className="text-sm">Title</label>
          <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Description</label>
          <Input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={onCreate}
            disabled={!newTitle.trim() || isPending}
          >
            Create
          </Button>
        </div>
      </div>
    </div>
  );
}
