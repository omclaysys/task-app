import { Link, useNavigate } from "react-router";
import { useState } from "react";
import { $api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const registerMutation = $api.useMutation("post", "/auth/register", {
    onSuccess: () => {
      toast.success("Account created. Please login.");
      navigate("/login");
    },
    onError: (err: any) => {
      toast.error(err?.detail || err?.message || "Registration failed");
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Create account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Username</label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button
            className="w-full"
            onClick={() => registerMutation.mutate({ body: { username, email, password } })}
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? "Creating..." : "Register"}
          </Button>
          <p className="text-center text-sm text-gray-600">
            Already have an account? <Link to="/login" className="underline">Login</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
