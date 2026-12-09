import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import type { Car, Human } from "@/lib/types";

interface CarFormProps {
  mode: "create" | "edit";
  humans: Human[];
  initial?: Car;
  busy: boolean;
  error?: string | null;
  onSubmit: (data: FormData) => void;
  onCancel: () => void;
}

export function CarForm({ mode, humans, initial, busy, error, onSubmit, onCancel }: CarFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [model, setModel] = useState(initial?.model ?? "");
  const [humanId, setHumanId] = useState(initial?.humanId ?? "");
  const [image, setImage] = useState<File | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data = new FormData();
    data.set("name", name.trim());
    data.set("model", model.trim());
    if (humanId) {
      data.set("humanId", humanId);
    } else if (mode === "edit") {
      data.set("humanId", "");
    }
    if (image) {
      data.set("image", image);
    }

    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit}>
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <div className="form-group">
        <label htmlFor="car-name">Name</label>
        <input
          id="car-name"
          className="form-control"
          type="text"
          required
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="car-model">Model</label>
        <input
          id="car-model"
          className="form-control"
          type="text"
          required
          autoComplete="off"
          value={model}
          onChange={(event) => setModel(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="car-human">Owner</label>
        <select
          id="car-human"
          className="form-control"
          value={humanId}
          onChange={(event) => setHumanId(event.target.value)}
        >
          <option value="">No owner</option>
          {humans.map((human) => (
            <option value={human.id} key={human.id}>
              {human.name} ({human.email})
            </option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label htmlFor="car-image">
          Image {mode === "edit" ? "(leave blank to keep current)" : ""}
        </label>
        <input
          id="car-image"
          className="form-control-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={mode === "create"}
          onChange={(event) => setImage(event.target.files?.[0] ?? null)}
        />
        {initial?.image ? (
          <img
            src={initial.image}
            alt={initial.name}
            className="mt-3 rounded"
            style={{ maxHeight: 160, maxWidth: "100%" }}
          />
        ) : null}
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? <span className="spinner-border spinner-border-sm mr-2" /> : null}
        {mode === "create" ? "Create Car" : "Save Changes"}
      </button>{" "}
      <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>
        Cancel
      </button>
    </form>
  );
}
