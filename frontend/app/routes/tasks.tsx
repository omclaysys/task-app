import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { $api, clearToken, getToken } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useNavigate } from "react-router";

type Task = {
  id: number;
  title: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  owner_id: number;
};

const STATUSES = ["Pending", "In Progress", "Completed"] as const;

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
  const [editStatus, setEditStatus] = useState<string>("Pending");

  // Official pattern from https://openapi-ts.dev/openapi-react-query/query-options
  // $api.queryOptions(method, path, fetchOptions) RETURNS:
  //   { queryKey: [method, path, params], queryFn, ... }
  //   where queryKey is exactly [method, path, params] as stated in the docs.
  // We spread the returned options into useQuery, and can pass additional options.
  const tasksListOptions = $api.queryOptions("get", "/tasks", {
    params: {
      query: {
        limit,
        offset,
        sort,
        ...(statusFilter ? { status: statusFilter } : {}),
      },
    },
  });

  // The full key for the current filter state (includes params) — this is what the active list uses.
  const currentListKey = tasksListOptions.queryKey;

  // Base prefix per docs: first two elements are [method, path].
  // We use this for invalidation so create/update/delete affect the current filtered list
  // without requiring a hard refresh, while still letting different filter combos have their own keys.
  const tasksBaseKey = currentListKey.slice(0, 2); // ["get", "/tasks"]

  const {
    data: tasks = [],
    isLoading,
    error: listError,
    refetch,
  } = useQuery({
    ...tasksListOptions,
    select: (d) => (d || []) as Task[],
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    enabled: !!getToken(),
    staleTime: 0, // always treat as stale after invalidations so refetches actually happen
  });

  // Surface fetch errors (UI shows retry when present)
  if (listError) {
    console.error("Tasks list fetch error:", listError);
  }

  const createMutation = $api.useMutation("post", "/tasks", {
    onSuccess: () => {
      toast.success("Task created");
      setShowCreate(false);
      setNewTitle("");
      setNewDesc("");
      // Official docs: $api.queryOptions returns { queryKey: [method, path, params] }
      // Use the *exact* current key (includes the active filters/sort params) so this specific list refetches now.
      const key = tasksListOptions.queryKey;
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.refetchQueries({ queryKey: key });
      // Also mark the whole /tasks family so other filter views update when user switches later.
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

  function logout() {
    clearToken();
    navigate("/login");
  }

  function startEdit(task: Task) {
    setEditing(task);
    setEditTitle(task.title);
    setEditDesc(task.description || "");
    setEditStatus(task.status);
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
        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <div className="text-xs text-gray-500 mb-1">Status</div>
            <select
              className="border rounded px-3 py-2 text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All</option>
              {STATUSES.map((s) => (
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
          <Button
            variant="outline"
            onClick={() => {
              // Per the docs you linked: queryKey from $api.queryOptions is [method, path, params]
              // For the Refresh button we target the *exact current key* for this filter state.
              const key = tasksListOptions.queryKey;
              queryClient.invalidateQueries({ queryKey: key });
              queryClient.refetchQueries({ queryKey: key });
              // Also call the hook refetch for the mounted query instance.
              refetch();
            }}
          >
            Refresh
          </Button>
        </div>

        {/* List */}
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
             ) : tasks.length === 0 ? (
               <div className="text-sm text-gray-500">No tasks yet. Create one!</div>
            ) : (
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
                      <Button size="sm" variant="outline" onClick={() => startEdit(task)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteMutation.mutate({ params: { path: { task_id: task.id } } })}
                        disabled={deleteMutation.isPending}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Create Dialog (simple modal) */}
      {showCreate && (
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
              <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button
                onClick={() => createMutation.mutate({ body: { title: newTitle, description: newDesc || null } })}
                disabled={!newTitle.trim() || createMutation.isPending}
              >
                Create
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Dialog */}
      {editing && (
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
                onChange={(e) => setEditStatus(e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={saveEdit} disabled={updateMutation.isPending}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
