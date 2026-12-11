import { act, cleanup, render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "@/contexts/AuthContext";
import Auth from "@/pages/Auth";
import ProtectedRoute from "@/components/ProtectedRoute";

const backend = vi.hoisted(() => ({
  session: null as null | { user: { id: string } },
  listener: undefined as undefined | ((event: string, session: unknown) => void),
  rpc: vi.fn(),
  signIn: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: backend.rpc,
  auth: {
    onAuthStateChange: (listener: typeof backend.listener) => {
      backend.listener = listener;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    },
    getSession: async () => ({ data: { session: backend.session } }),
    signInWithPassword: backend.signIn,
    signUp: vi.fn(), signOut: vi.fn(),
  },
} }));
vi.mock("@/components/Header", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

function open(path = "/login") {
  render(<MemoryRouter initialEntries={[path]}><AuthProvider><Routes>
    <Route path="/login" element={<Auth />} />
    <Route path="/auth" element={<Auth />} />
    <Route path="/admin" element={<ProtectedRoute requireAdmin><div>Admin destination</div></ProtectedRoute>} />
    <Route path="/dashboard-anggota" element={<div>Member destination</div>} />
    <Route path="/" element={<div>Home destination</div>} />
  </Routes></AuthProvider></MemoryRouter>);
}

beforeEach(() => {
  vi.clearAllMocks();
  backend.session = null;
  backend.rpc.mockResolvedValue({ data: true, error: null });
});
afterEach(cleanup);

describe("login destinations", () => {
  it.each(["/login", "/auth"])("redirects an existing admin at %s only after role validation", async (path) => {
    backend.session = { user: { id: "admin-id" } };
    let resolveRole: (value: unknown) => void = () => {};
    backend.rpc.mockImplementation(() => new Promise(resolve => { resolveRole = resolve; }));
    open(path);
    await waitFor(() => expect(backend.rpc).toHaveBeenCalledWith("is_admin"));
    expect(screen.queryByText("Member destination")).toBeNull();
    expect(screen.queryByText("Home destination")).toBeNull();
    await act(async () => { resolveRole({ data: true, error: null }); });
    expect(await screen.findByText("Admin destination")).toBeInTheDocument();
  });

  it("sends a member to /dashboard-anggota", async () => {
    backend.session = { user: { id: "member-id" } };
    backend.rpc.mockResolvedValue({ data: false, error: null });
    open();
    expect(await screen.findByText("Member destination")).toBeInTheDocument();
  });

  it("sends a newly signed-in admin to /admin", async () => {
    backend.signIn.mockImplementation(async () => {
      backend.listener?.("SIGNED_IN", { user: { id: "admin-id" } });
      return { error: null };
    });
    open();
    fireEvent.change(await screen.findByPlaceholderText("email@example.com"), { target: { value: "admin@example.org" } });
    fireEvent.change(screen.getByPlaceholderText("••••••••"), { target: { value: "test-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
    expect(await screen.findByText("Admin destination")).toBeInTheDocument();
    expect(backend.signIn).toHaveBeenCalledOnce();
  });
});