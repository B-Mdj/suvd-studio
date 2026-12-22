import type { Metadata } from "next";
import { dictionary } from "@/content/dictionary";
import { ManageView } from "@/features/manage-booking/manage-view";

export const metadata: Metadata = {
  title: `${dictionary.mn.manage.title} · ${dictionary.mn.meta.title}`,
};

export default function MongolianBookingPage() {
  return <ManageView locale="mn" />;
}
