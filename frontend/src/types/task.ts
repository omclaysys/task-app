export type Task = {
  id: number;
  title: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  owner_id: number;
};

export const STATUSES = ["Pending", "In Progress", "Completed"] as const;
export type TaskStatus = (typeof STATUSES)[number];
