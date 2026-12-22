import type { Metadata } from "next";
import { dictionary } from "@/content/dictionary";
import { ManageView } from "@/features/manage-booking/manage-view";

export const metadata: Metadata = {
  title: `${dictionary.en.manage.title} · ${dictionary.en.meta.title}`,
};

export default function EnglishBookingPage() {
  return <ManageView locale="en" />;
}
