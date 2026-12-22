import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RootDocument } from "@/components/root-document";
import { dictionary } from "@/content/dictionary";

export const metadata: Metadata = dictionary.en.meta;

export default function EnglishLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
