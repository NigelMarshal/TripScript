import { redirect } from "next/navigation";

export default async function LocaleIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Redirect to the plan page set in the locale the user is in
  redirect(`/${locale}/plan`);
}
