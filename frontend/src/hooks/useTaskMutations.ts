import { useQueryClient } from "@tanstack/react-query";
import { $api } from "@/lib/api/client";
import { toast } from "sonner";
import type { Task } from "@/types/task";

type TasksListOptions = {
  queryKey: unknown;
};

type UseTaskMutationsParams = {
  tasksListOptions: TasksListOptions;
  setShowCreate: (v: boolean) => void;
  setNewTitle: (v: string) => void;
  setNewDesc: (v: string) => void;
  setEditing: (t: Task | null) => void;
};

export function useTaskMutations({
  tasksListOptions,
  setShowCreate,
  setNewTitle,
  setNewDesc,
  setEditing,
}: UseTaskMutationsParams) {
  const queryClient = useQueryClient();

  const createMutation = $api.useMutation("post", "/tasks", {
    onSuccess: () => {
      toast.success("Task created");
      setShowCreate(false);
      setNewTitle("");
      setNewDesc("");
      const key = tasksListOptions.queryKey;
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.refetchQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: ["get", "/tasks"] });
    },
    onError: () => toast.error("Failed to create task"),
  });

  const updateMutation = $api.useMutation("put", "/tasks/{task_id}", {
    onSuccess: () => {
      toast.success("Task updated");
      setEditing(null);
      const key = tasksListOptions.queryKey;
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.refetchQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: ["get", "/tasks"] });
    },
    onError: () => toast.error("Failed to update task"),
  });

  const deleteMutation = $api.useMutation("delete", "/tasks/{task_id}", {
    onSuccess: () => {
      toast.success("Task deleted");
      const key = tasksListOptions.queryKey;
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.refetchQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: ["get", "/tasks"] });
    },
    onError: () => toast.error("Failed to delete task"),
  });

  return { createMutation, updateMutation, deleteMutation };
}
