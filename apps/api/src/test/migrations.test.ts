import { afterAll, expect, it } from "vitest";
import { dispose, env } from "./cloudflare-workers";
import { applyMigration, migrations } from "./db";

afterAll(dispose);

it("0002 keeps existing appointments and marks paid ones as paid", async () => {
  const [first, second] = migrations;
  if (!first || !second) throw new Error("Missing migrations");
  await applyMigration(first);
  await env.DB.batch(
    ["PENDING", "PAID"].map((status, index) =>
      env.DB.prepare(
        `INSERT INTO appointments (id, reference, service_id, stylist_id, date, start_time,
           duration_min, name, phone, price, deposit, invoice_id, status, created_at)
         VALUES (?, ?, 'manicure', 'anu', '2030-06-05', '10:00', 60, 'Test', '+97699112233',
           45000, 9000, 'inv', ?, 1000)`,
      ).bind(index + 5, `SV-${status}`, status),
    ),
  );
  await applyMigration(second);

  const { results } = await env.DB.prepare("SELECT * FROM appointments ORDER BY id").all();
  expect(results).toMatchObject([
    { id: 5, status: "PENDING", refund_status: "NONE", paid_at: null, invoice_id: "inv" },
    { id: 6, status: "PAID", refund_status: "NONE", paid_at: 1000, payment_id: null },
  ]);
});
