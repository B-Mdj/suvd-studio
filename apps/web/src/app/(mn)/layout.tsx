import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RootDocument } from "@/components/root-document";
import { dictionary } from "@/content/dictionary";

export const metadata: Metadata = dictionary.mn.meta;

export default function MongolianLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <RootDocument locale="mn">{children}</RootDocument>;
}
