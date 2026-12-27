import { notFound } from "next/navigation";
import { readStore } from "@/lib/store";
import { VehicleDetailClient } from "@/components/VehicleDetailClient";

export const dynamic = "force-dynamic";

export default function VehiclePage({ params }: { params: { id: string } }) {
  const store = readStore();
  const vehicle = store.vehicles.find(
    (v) => v.id === params.id || v.slug === params.id
  );
  if (!vehicle) notFound();
  return (
    <VehicleDetailClient
      vehicle={vehicle}
      phone={store.settings.phone}
      whatsapp={store.settings.whatsapp}
    />
  );
}
