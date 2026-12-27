import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MasterHub } from "@/components/master-hub";
import { STORAGE_KEY } from "@/lib/hub-data";

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async () => ({ok: true, json: async () => ({results: []})})));
});
describe("modernized navigation and preserved storage", () => {
  it("searches the dashboard and clears the search", async () => {
    const user = userEvent.setup();
    render(<MasterHub />);
    await user.type(screen.getByRole("textbox", {name: "Search tools or actions"}), "Recovery Value");
    expect(screen.getByRole("button", {name: /Recovery Value Calculator/})).toBeInTheDocument();
    await user.click(screen.getByRole("button", {name: "Clear search"}));
    expect(screen.getByRole("textbox", {name: "Search tools or actions"})).toHaveValue("");
  });
  it("navigates using a metric and keeps the existing saved task schema", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({version:1,data:{tasks:[{id:"legacy",title:"Existing task",lane:"P",important:false,complete:false,due:""}],projects:[],notifications:0}}));
    const user = userEvent.setup();
    render(<MasterHub />);
    await screen.findByText("Existing task");
    await user.click(screen.getByRole("button", {name: /Open actions.*Review your tasks/}));
    expect(screen.getByRole("heading", {name: "Action Center"})).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", {name: "Complete Existing task"}));
    expect(screen.getByRole("heading", {name: "Completed"})).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).data.tasks[0]).toMatchObject({id:"legacy",lane:"P",complete:true});
  });
  it("supports keyboard escape and named dialog", async () => {
    const user = userEvent.setup();
    render(<MasterHub />);
    await user.click(screen.getAllByRole("button", {name:"Add action"})[0]);
    expect(within(screen.getByRole("dialog", {name:"Add action"})).getByLabelText("Action")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
