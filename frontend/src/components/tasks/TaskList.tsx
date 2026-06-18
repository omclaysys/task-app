import { Button } from "@/components/ui/button";
import type { Task } from "@/types/task";

type TaskListProps = {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  deletePending: boolean;
};

export function TaskList({ tasks, onEdit, onDelete, deletePending }: TaskListProps) {
  if (tasks.length === 0) {
    return <div className="text-sm text-gray-500">No tasks yet. Create one!</div>;
  }

  return (
    <div className="divide-y">
      {tasks.map((task) => (
        <div key={task.id} className="py-3 flex items-start justify-between gap-4">
          <div>
            <div className="font-medium">{task.title}</div>
            {task.description && (
              <div className="text-sm text-gray-600">{task.description}</div>
            )}
            <div className="text-xs text-gray-500 mt-1">
              {task.status} • {new Date(task.created_at).toLocaleString()}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(task)}>
              Edit
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onDelete(task.id)}
              disabled={deletePending}
            >
              Delete
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
