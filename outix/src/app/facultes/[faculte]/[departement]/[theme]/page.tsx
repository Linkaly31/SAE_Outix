import { notFound, redirect } from "next/navigation";

import { getDepartment } from "@/lib/hierarchy";
import { getTheme } from "@/lib/hierarchy-queries";

// A theme has no page of its own : it is a section of the department page.
// This URL sends to the department page with this theme opened.
export default async function IWIThemeRedirectPage({ params } : { params: Promise<{ faculte: string; departement: string; theme: string }> }) {
  const { faculte, departement, theme: themeParam } = await params;

  const found = getDepartment(faculte, departement);
  if (!found) notFound();

  const { faculty, department } = found;

  const themeItem = await getTheme(department.id, themeParam);
  if (!themeItem) notFound();

  redirect(`/facultes/${faculty.slug}/${department.slug}?theme=${themeItem.slug}`);
}