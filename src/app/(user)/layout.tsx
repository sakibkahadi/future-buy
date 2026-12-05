import { AppNavigation } from "@/components/AppNavigation";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app">
      <AppNavigation
        brand="FutureBuy"
        brandHref="/dashboard"
        links={[
          { href: "/dashboard", label: "Dashboard" },
          { href: "/purchases", label: "Purchases" },
          { href: "/recycle-bin", label: "Recycle bin" },
        ]}
      />
      {children}
    </div>
  );
}
