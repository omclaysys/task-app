import { Link, useNavigate } from "react-router";
import { useState } from "react";
import { $api, setToken, clearToken } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("demo");
  const [password, setPassword] = useState("demo123");

  const loginMutation = $api.useMutation("post", "/auth/login", {
    onSuccess: (data) => {
      setToken(data.access_token);
      toast.success("Logged in");
      navigate("/tasks");
    },
    onError: (err: any) => {
      toast.error((err as any)?.detail || err?.message || "Login failed");
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Username</label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button
            className="w-full"
            onClick={() => loginMutation.mutate({ body: { username, password } })}
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Logging in..." : "Login"}
          </Button>
          <p className="text-center text-sm text-gray-600">
            No account? <Link to="/register" className="underline">Register</Link>
          </p>
          <p className="text-center text-xs text-gray-500">
            Demo: demo / demo123
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
