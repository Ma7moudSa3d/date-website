import RomanticDateApp from "@/components/romantic-date-app";
import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await db.execute(sql`select 1`);

  return <RomanticDateApp />;
}
