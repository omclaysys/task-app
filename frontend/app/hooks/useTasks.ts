import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { $api, getToken } from "@/lib/api/client";
import type { Task } from "@/types/task";

type UseTasksParams = {
  statusFilter: string;
  sort: "desc" | "asc";
  limit: number;
  offset: number;
};

export function useTasks({ statusFilter, sort, limit, offset }: UseTasksParams) {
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
    staleTime: 0,
  });

  if (listError) {
    console.error("Tasks list fetch error:", listError);
  }

  return { tasks, isLoading, listError, refetch, tasksListOptions };
}
