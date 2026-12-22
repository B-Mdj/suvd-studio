import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { insertIfFree } from "../services/appointments-repo";
import type { NewAppointment } from "../services/appointments-repo";
import { env } from "./cloudflare-workers";

const migrationsDir = join(import.meta.dirname, "../../migrations");

export const migrations: readonly string[] = readdirSync(migrationsDir).sort();

export async function applyMigration(file: string): Promise<void> {
  const statements = readFileSync(join(migrationsDir, file), "utf8")
    .replace(/--.*$/gm, "")
    .split(";")
    .filter((statement) => statement.trim());
  await env.DB.batch(statements.map((statement) => env.DB.prepare(statement)));
}

/** An empty, fully migrated database. */
export async function resetDb(): Promise<void> {
  await env.DB.prepare("DROP TABLE IF EXISTS appointments").run();
  for (const file of migrations) await applyMigration(file);
}

let count = 0;

/** Holds a slot, or returns null if it is taken. */
export async function hold(
  now: Date,
  changes: Partial<NewAppointment> = {},
): Promise<string | null> {
  count += 1;
  const appointment: NewAppointment = {
    // Digits 0 and 1 are not in the reference alphabet.
    reference: `SV-${String(count).padStart(6, "0").replaceAll("0", "X").replaceAll("1", "Y")}`,
    serviceId: "womens-cut",
    stylistId: "nomin",
    date: "2030-06-05",
    startTime: "14:00",
    durationMin: 60,
    name: "Test",
    phone: "+97699112233",
    note: null,
    price: 45_000,
    deposit: 9_000,
    ...changes,
  };
  return (await insertIfFree(appointment, now)) ? appointment.reference : null;
}

export async function setColumn(
  reference: string,
  column: "invoice_id" | "date" | "start_time",
  value: string,
): Promise<void> {
  await env.DB.prepare(`UPDATE appointments SET ${column} = ? WHERE reference = ?`)
    .bind(value, reference)
    .run();
}
