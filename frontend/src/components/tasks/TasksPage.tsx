import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { $api, clearToken, getToken } from "@/lib/api/client";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { useTasks } from "@/hooks/useTasks";
import { useTaskMutations } from "@/hooks/useTaskMutations";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskList } from "@/components/tasks/TaskList";
import { CreateTaskModal } from "@/components/tasks/CreateTaskModal";
import { EditTaskModal } from "@/components/tasks/EditTaskModal";
import { STATUSES, type Task, type TaskStatus } from "@/types/task";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TasksPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [sort, setSort] = useState<"desc" | "asc">("desc");
  const [limit] = useState(50);
  const [offset] = useState(0);

  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const [editing, setEditing] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editStatus, setEditStatus] = useState<TaskStatus>("Pending");

  const { tasks, isLoading, listError, refetch, tasksListOptions } = useTasks({
    statusFilter,
    sort,
    limit,
    offset,
  });

  const { createMutation, updateMutation, deleteMutation } = useTaskMutations({
    tasksListOptions,
    setShowCreate,
    setNewTitle,
    setNewDesc,
    setEditing,
  });

  function logout() {
    clearToken();
    navigate("/login");
  }

  function startEdit(task: Task) {
    setEditing(task);
    setEditTitle(task.title);
    setEditDesc(task.description || "");
    setEditStatus(task.status as TaskStatus);
  }

  function saveEdit() {
    if (!editing) return;
    updateMutation.mutate({
      params: { path: { task_id: editing.id } },
      body: {
        title: editTitle,
        description: editDesc || null,
        status: editStatus,
      },
    });
  }

  function handleCreate() {
    createMutation.mutate({ body: { title: newTitle, description: newDesc || null } });
  }

  function handleDelete(id: number) {
    deleteMutation.mutate({ params: { path: { task_id: id } } });
  }

  function handleRefresh() {
    const key = tasksListOptions.queryKey;
    queryClient.invalidateQueries({ queryKey: key });
    queryClient.refetchQueries({ queryKey: key });
    refetch();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="font-semibold">Tasks</div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setShowCreate(true)}>New Task</Button>
            <Button variant="ghost" onClick={logout}>Logout</Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-4">
        <TaskFilters
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          sort={sort}
          setSort={setSort}
          statuses={STATUSES}
          onRefresh={handleRefresh}
        />

        <Card>
          <CardHeader>
            <CardTitle>Your Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-sm text-gray-500">Loading...</div>
            ) : listError ? (
              <div className="text-sm text-red-600">
                Failed to load tasks. <button className="underline" onClick={() => refetch()}>Retry</button>
              </div>
            ) : (
              <TaskList
                tasks={tasks}
                onEdit={startEdit}
                onDelete={handleDelete}
                deletePending={deleteMutation.isPending}
              />
            )}
          </CardContent>
        </Card>
      </main>

      <CreateTaskModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        newTitle={newTitle}
        setNewTitle={setNewTitle}
        newDesc={newDesc}
        setNewDesc={setNewDesc}
        onCreate={handleCreate}
        isPending={createMutation.isPending}
      />

      <EditTaskModal
        open={!!editing}
        onClose={() => setEditing(null)}
        editTitle={editTitle}
        setEditTitle={setEditTitle}
        editDesc={editDesc}
        setEditDesc={setEditDesc}
        editStatus={editStatus}
        setEditStatus={setEditStatus}
        onSave={saveEdit}
        isPending={updateMutation.isPending}
        statuses={STATUSES}
      />
    </div>
  );
}
