import { GlossaryClient } from "@/components/glossary/GlossaryClient";
import { getAllGlossaryEntries } from "@/lib/content";

export default function GlossaryPage() {
  const entries = getAllGlossaryEntries();
  return <GlossaryClient entries={entries} />;
}
