import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import type { Human } from "@/lib/types";

export interface HumanFormValues {
  name: string;
  age: number;
  email: string;
  phone: string;
  password: string;
  verified: boolean;
}

interface HumanFormProps {
  mode: "create" | "edit";
  initial?: Human;
  busy: boolean;
  error?: string | null;
  onSubmit: (values: HumanFormValues) => void;
  onCancel: () => void;
}

export function HumanForm({ mode, initial, busy, error, onSubmit, onCancel }: HumanFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [age, setAge] = useState(initial?.age?.toString() ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [password, setPassword] = useState("");
  const [verified, setVerified] = useState(initial?.verified ?? false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit({
      name: name.trim(),
      age: Number(age),
      email: email.trim(),
      phone: phone.trim(),
      password,
      verified,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <div className="form-group">
        <label htmlFor="human-name">Name</label>
        <input
          id="human-name"
          className="form-control"
          type="text"
          required
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="human-age">Age</label>
        <input
          id="human-age"
          className="form-control"
          type="number"
          min={0}
          max={150}
          required
          value={age}
          onChange={(event) => setAge(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="human-email">Email</label>
        <input
          id="human-email"
          className="form-control"
          type="email"
          required
          autoComplete="off"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="human-phone">Phone</label>
        <input
          id="human-phone"
          className="form-control"
          type="tel"
          required
          autoComplete="off"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="human-password">
          Password {mode === "edit" ? "(leave blank to keep current)" : ""}
        </label>
        <input
          id="human-password"
          className="form-control"
          type="password"
          minLength={8}
          required={mode === "create"}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <div className="form-check mb-3">
        <input
          id="human-verified"
          className="form-check-input"
          type="checkbox"
          checked={verified}
          onChange={(event) => setVerified(event.target.checked)}
        />
        <label className="form-check-label" htmlFor="human-verified">
          Verified
        </label>
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? <span className="spinner-border spinner-border-sm mr-2" /> : null}
        {mode === "create" ? "Create Human" : "Save Changes"}
      </button>{" "}
      <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>
        Cancel
      </button>
    </form>
  );
}
