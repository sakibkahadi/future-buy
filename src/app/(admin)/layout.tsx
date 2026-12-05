import { AppNavigation } from "@/components/AppNavigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app">
      <AppNavigation
        brand="FutureBuy Admin"
        brandHref="/admin"
        links={[{ href: "/admin", label: "All users" }]}
      />
      {children}
    </div>
  );
}
