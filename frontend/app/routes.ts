import type { RouteConfig } from "@react-router/dev/routes";
import { route, index, layout } from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  layout("routes/_protected.tsx", [
    route("tasks", "routes/tasks.tsx"),
  ]),
] satisfies RouteConfig;
