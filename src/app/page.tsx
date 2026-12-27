import { readStore } from "@/lib/store";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const store = readStore();
  return (
    <HomeClient
      vehicles={store.vehicles}
      settings={{
        phone: store.settings.phone,
        whatsapp: store.settings.whatsapp,
        contactEmail: store.settings.contactEmail,
        address: store.settings.address,
      }}
    />
  );
}
