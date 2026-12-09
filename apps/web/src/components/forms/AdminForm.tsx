import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import type { AdminUser } from "@/lib/types";

export interface AdminFormValues {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
}

interface AdminFormProps {
  mode: "create" | "edit";
  initial?: AdminUser;
  busy: boolean;
  error?: string | null;
  onSubmit: (values: AdminFormValues) => void;
  onCancel: () => void;
}

export function AdminForm({ mode, initial, busy, error, onSubmit, onCancel }: AdminFormProps) {
  const [firstName, setFirstName] = useState(initial?.firstName ?? "");
  const [lastName, setLastName] = useState(initial?.lastName ?? "");
  const [username, setUsername] = useState(initial?.username ?? "");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim(),
      password,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <div className="form-row">
        <div className="form-group col-md-6">
          <label htmlFor="admin-first-name">First name</label>
          <input
            id="admin-first-name"
            className="form-control"
            type="text"
            required
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />
        </div>
        <div className="form-group col-md-6">
          <label htmlFor="admin-last-name">Last name</label>
          <input
            id="admin-last-name"
            className="form-control"
            type="text"
            required
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
          />
        </div>
      </div>
      <div className="form-group">
        <label htmlFor="admin-username">Username</label>
        <input
          id="admin-username"
          className="form-control"
          type="text"
          required
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="admin-password">
          Password {mode === "edit" ? "(leave blank to keep current)" : ""}
        </label>
        <input
          id="admin-password"
          className="form-control"
          type="password"
          minLength={8}
          required={mode === "create"}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? <span className="spinner-border spinner-border-sm mr-2" /> : null}
        {mode === "create" ? "Create Admin" : "Save Changes"}
      </button>{" "}
      <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>
        Cancel
      </button>
    </form>
  );
}
