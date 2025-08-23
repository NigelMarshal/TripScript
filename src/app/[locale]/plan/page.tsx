import SearchPanel from "@/components/planner/SearchPanel";
import type { Locale } from "@/i18n/config";

type PlanPageProps = {
  params: Promise<{ locale: Locale }>;
};

export default async function PlanPage({ params }: PlanPageProps) {
  const { locale } = await params;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <SearchPanel lang={locale} />
      </div>
    </div>
  );
}
