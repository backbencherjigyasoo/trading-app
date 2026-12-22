import type { Metadata } from "next";
import { AlertForm } from "@/features/alerts/AlertForm";
import { AlertsList } from "@/features/alerts/AlertsList";

export const metadata: Metadata = { title: "Alerts · Trading App" };

export default function AlertsPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Price alerts</h1>
      <AlertForm />
      <AlertsList />
    </>
  );
}
