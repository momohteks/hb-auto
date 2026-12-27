import { isAdminAuthenticated } from "@/lib/auth";
import { readStore } from "@/lib/store";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const authenticated = isAdminAuthenticated();
  const store = readStore();
  return (
    <AdminClient
      authenticated={authenticated}
      initialVehicles={store.vehicles}
      initialSubscribers={authenticated ? store.subscribers : []}
      initialMessages={authenticated ? store.messages : []}
      initialSettings={store.settings}
    />
  );
}
