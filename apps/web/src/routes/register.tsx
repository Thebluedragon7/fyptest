import { useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { registerAdmin } from "@/lib/auth";
import { sessionQuery } from "@/lib/queries";
import { Alert } from "@/components/ui/Alert";

export const Route = createFileRoute("/register")({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery);
    if (session) {
      throw redirect({ to: "/admin/dashboard" });
    }
  },
  component: RegisterPage,
});

function RegisterPage() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();

  const register = useMutation({
    mutationFn: () =>
      registerAdmin({
        firstName: form.firstName,
        lastName: form.lastName,
        username: form.username,
        password: form.password,
      }),
    onSuccess: async (data) => {
      queryClient.setQueryData(sessionQuery.queryKey, data.user);
      await router.navigate({ to: "/admin/dashboard", replace: true });
    },
  });

  const update = (field: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (form.password !== form.confirmPassword) {
      setFormError("Passwords do not match");
      return;
    }

    register.mutate();
  };

  return (
    <div className="bg-gradient-primary min-vh-100 d-flex align-items-center">
      <div className="container">
        <div className="card o-hidden border-0 shadow-lg my-5">
          <div className="card-body p-0">
            <div className="row">
              <div className="col-lg-5 d-none d-lg-block bg-gradient-primary" />
              <div className="col-lg-7">
                <div className="p-5">
                  <div className="text-center">
                    <h1 className="h4 text-gray-900 mb-4">Create the first admin</h1>
                    <p className="text-gray-600 mb-4">
                      Registration is only available while no admin exists.
                    </p>
                  </div>

                  {formError ? (
                    <Alert variant="danger" onClose={() => setFormError(null)}>
                      {formError}
                    </Alert>
                  ) : null}
                  {register.error ? (
                    <Alert variant="danger" onClose={() => register.reset()}>
                      {register.error.message}
                    </Alert>
                  ) : null}

                  <form className="user" onSubmit={onSubmit}>
                    <div className="form-group row">
                      <div className="col-sm-6 mb-3 mb-sm-0">
                        <input
                          type="text"
                          className="form-control form-control-user"
                          placeholder="First Name"
                          autoComplete="given-name"
                          required
                          value={form.firstName}
                          onChange={update("firstName")}
                        />
                      </div>
                      <div className="col-sm-6">
                        <input
                          type="text"
                          className="form-control form-control-user"
                          placeholder="Last Name"
                          autoComplete="family-name"
                          required
                          value={form.lastName}
                          onChange={update("lastName")}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <input
                        type="text"
                        className="form-control form-control-user"
                        placeholder="Username"
                        autoComplete="username"
                        required
                        value={form.username}
                        onChange={update("username")}
                      />
                    </div>
                    <div className="form-group row">
                      <div className="col-sm-6 mb-3 mb-sm-0">
                        <input
                          type="password"
                          className="form-control form-control-user"
                          placeholder="Password"
                          autoComplete="new-password"
                          minLength={8}
                          required
                          value={form.password}
                          onChange={update("password")}
                        />
                      </div>
                      <div className="col-sm-6">
                        <input
                          type="password"
                          className="form-control form-control-user"
                          placeholder="Repeat Password"
                          autoComplete="new-password"
                          minLength={8}
                          required
                          value={form.confirmPassword}
                          onChange={update("confirmPassword")}
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary btn-user btn-block"
                      disabled={register.isPending}
                    >
                      {register.isPending ? (
                        <>
                          <span className="spinner-border spinner-border-sm mr-2" />
                          Creating account…
                        </>
                      ) : (
                        "Register Account"
                      )}
                    </button>
                  </form>

                  <hr />
                  <div className="text-center">
                    <Link className="small" to="/login">
                      Already have an account? Login
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
