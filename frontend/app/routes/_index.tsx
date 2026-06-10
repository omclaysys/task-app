import { Link } from "react-router";

export default function Index() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-md text-center space-y-4">
        <h1 className="text-3xl font-semibold">Task Management</h1>
        <p className="text-gray-600">Simple full-stack demo with FastAPI + React Router v7.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/login" className="underline">Login</Link>
          <Link to="/register" className="underline">Register</Link>
          <Link to="/tasks" className="underline">Tasks (if logged in)</Link>
        </div>
        <p className="text-xs text-gray-500">Default demo user: demo / demo123</p>
      </div>
    </div>
  );
}
