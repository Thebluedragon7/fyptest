import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Alert } from "@/components/ui/Alert";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-gradient-primary min-vh-100 d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-5 col-lg-6 col-md-8">
            <div className="card o-hidden border-0 shadow-lg my-5">
              <div className="card-body p-5">
                <div className="text-center">
                  <h1 className="h4 text-gray-900 mb-4">Forgot Password?</h1>
                  <p className="text-gray-600 mb-4">
                    Enter your email and an administrator will help you reset the account.
                  </p>
                </div>

                {submitted ? (
                  <Alert variant="info">
                    Password reset is not configured yet. Contact an existing administrator to reset
                    your account.
                  </Alert>
                ) : null}

                <form className="user" onSubmit={onSubmit}>
                  <div className="form-group">
                    <input
                      type="email"
                      className="form-control form-control-user"
                      placeholder="Email Address"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-user btn-block">
                    Request Reset
                  </button>
                </form>

                <hr />
                <div className="text-center">
                  <Link className="small" to="/login">
                    Back to Login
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
