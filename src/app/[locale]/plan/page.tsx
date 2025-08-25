import type { Locale } from "next-intl";
import PlanClient from "../PlanClient";

type PlanPageProps = { params: Promise<{ locale: Locale }> };

export default async function PlanPage({ params }: PlanPageProps) {
  const { locale } = await params;
  return <PlanClient lang={locale} />;
}
