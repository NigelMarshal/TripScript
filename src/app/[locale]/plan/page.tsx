import SearchPanel from "@/components/planner/SearchPanel";

export default function PlanPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <SearchPanel />
      </div>
    </div>
  );
}
