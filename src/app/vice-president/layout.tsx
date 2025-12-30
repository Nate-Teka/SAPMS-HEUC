import Navbar from "@/components/Navbar";
import { SidebarProvider } from "@/components/ui/sidebar";
import VPSidebar from "@/components/VPSidebar";
import { cookies } from "next/headers";

export default async function VPRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <VPSidebar/>
      <main className="w-full">
        <Navbar />
        <div className="px-4">{children}</div>
      </main>
    </SidebarProvider>
  );
}
