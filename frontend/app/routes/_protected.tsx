import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router";
import { getToken } from "@/lib/api/client";

// SPA Mode (ssr: false) does not allow server-only `loader` exports.
// Guard client-side with localStorage token instead.
export default function ProtectedLayout() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!getToken()) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  return <Outlet />;
}
