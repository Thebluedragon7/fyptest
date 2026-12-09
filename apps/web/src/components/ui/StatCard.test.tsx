import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatCard } from "./StatCard";

describe("StatCard", () => {
  it("renders its label and value", () => {
    render(<StatCard label="Humans" value={12} icon="fa-users" color="primary" />);

    expect(screen.getByText("Humans")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });
});
