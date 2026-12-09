import { useState, type FormEvent } from "react";
import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { loginAdmin } from "@/lib/auth";
import { sessionQuery } from "@/lib/queries";
import { Alert } from "@/components/ui/Alert";

export const Route = createFileRoute("/login")({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery);
    if (session) {
      throw redirect({ to: "/admin/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const queryClient = useQueryClient();
  const router = useRouter();

  const login = useMutation({
    mutationFn: () => loginAdmin(username, password),
    onSuccess: async (data) => {
      queryClient.setQueryData(sessionQuery.queryKey, data.user);
      await router.navigate({ to: "/admin/dashboard", replace: true });
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    login.mutate();
  };

  return (
    <div className="bg-gradient-primary min-vh-100 d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-5 col-lg-6 col-md-8">
            <div className="card o-hidden border-0 shadow-lg my-5">
              <div className="card-body p-5">
                <div className="text-center">
                  <h1 className="h4 text-gray-900 mb-4">Admin Login</h1>
                </div>

                {login.error ? (
                  <Alert variant="danger" onClose={() => login.reset()}>
                    {login.error.message}
                  </Alert>
                ) : null}

                <form className="user" onSubmit={onSubmit}>
                  <div className="form-group">
                    <input
                      type="text"
                      className="form-control form-control-user"
                      id="admin-username"
                      name="username"
                      placeholder="Username"
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="password"
                      className="form-control form-control-user"
                      id="admin-password"
                      name="password"
                      placeholder="Password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-user btn-block"
                    disabled={login.isPending}
                  >
                    {login.isPending ? (
                      <>
                        <span className="spinner-border spinner-border-sm mr-2" />
                        Signing in…
                      </>
                    ) : (
                      "Login"
                    )}
                  </button>
                </form>

                <hr />
                <div className="text-center">
                  <Link className="small" to="/forgot-password">
                    Forgot Password?
                  </Link>
                </div>
                <div className="text-center">
                  <Link className="small" to="/register">
                    Create the first admin account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
