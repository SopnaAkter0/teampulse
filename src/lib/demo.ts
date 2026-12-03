import type { Uncertainty } from "./engine";

/** The demo project every new workspace starts with. Keys are local refs, not DB ids. */
export const DEMO_PROJECT = {
  name: "Mobile App Launch",
  startDate: "2027-01-11",
  tasks: [
    { key: "A", name: "Requirements", team: "Product", duration: 5, uncertainty: "LOW" },
    { key: "B", name: "UX design", team: "Design", duration: 8, uncertainty: "MEDIUM" },
    { key: "C", name: "API design", team: "Engineering", duration: 4, uncertainty: "LOW" },
    { key: "D", name: "Backend build", team: "Engineering", duration: 12, uncertainty: "HIGH" },
    { key: "E", name: "Frontend build", team: "Engineering", duration: 10, uncertainty: "MEDIUM" },
    { key: "F", name: "Integration", team: "Engineering", duration: 6, uncertainty: "HIGH" },
    { key: "G", name: "QA testing", team: "QA", duration: 5, uncertainty: "MEDIUM" },
    { key: "H", name: "Release docs", team: "Support", duration: 3, uncertainty: "LOW" },
    { key: "I", name: "Store launch", team: "Marketing", duration: 2, uncertainty: "LOW" },
  ] satisfies { key: string; name: string; team: string; duration: number; uncertainty: Uncertainty }[],
  dependencies: [
    ["A", "B"], ["A", "C"], ["C", "D"], ["B", "E"], ["D", "F"],
    ["E", "F"], ["F", "G"], ["D", "H"], ["G", "I"], ["H", "I"],
  ] as [string, string][],
  scenarios: [
    { name: "Backend slips 4d", delays: { D: 4 } },
    { name: "UX + QA slip", delays: { B: 3, G: 2 } },
  ],
};
