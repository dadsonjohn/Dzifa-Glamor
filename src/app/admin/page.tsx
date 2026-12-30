import type { Metadata } from "next";
import { asc, desc } from "drizzle-orm";
import { AdminDashboard, AdminLogin, type AdminData } from "@/components/Admin";
import { ADMIN_EMAIL, isAuthorized } from "@/lib/admin-auth";
import { getDb } from "@/db";
import { orders, products, shippingZones } from "@/db/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await isAuthorized())) return <AdminLogin />;

  let initial: AdminData = { products: [], orders: [], zones: [] };
  try {
    const [rows, ords, zones] = await Promise.all([
      getDb().select().from(products).orderBy(asc(products.id)),
      getDb().select().from(orders).orderBy(desc(orders.createdAt)).limit(80),
      getDb().select().from(shippingZones).orderBy(asc(shippingZones.sortOrder)),
    ]);
    initial = {
      products: rows as unknown as Record<string, unknown>[],
      orders: ords as unknown as Record<string, unknown>[],
      zones: zones as unknown as Record<string, unknown>[],
    };
  } catch {
    /* dashboard "Sync" will retry against the API */
  }

  return (
    <>
      <span className="sr-only">Owner console for {ADMIN_EMAIL}</span>
      <AdminDashboard initial={initial} />
    </>
  );
}
