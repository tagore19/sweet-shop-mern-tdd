import { render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import axios from "axios";
import { vi } from "vitest";
vi.mock("axios");
test("renders sweets from API", async () => {
  axios.get.mockResolvedValue({ data: [{ _id: "1", name: "Ladoo", category: "mithai", price: 10, quantity: 5 }]});
  render(<App />);
  await waitFor(() => expect(screen.getByText("Ladoo")).toBeInTheDocument());
});
