"use client"

import { CalendarCheck, ChevronRight, TrendingUp } from "lucide-react"
import {
  LayoutDashboard,
  Users,
  Shield,
  Building2,
  BookOpen,
  Layers,
  GraduationCap,
  Settings,
  FileText,
  Activity,
  Database,
  KeyRound,
  LifeBuoy,
  ChartBar,
  ClipboardList,
  ServerCog,
  Bell,
  ShieldCheck,
  FileBarChart,
  ClipboardCheck,
  CalendarDays
} from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import Link from "next/link"

// Fixed import for calendar days for schedule for instructor
const iconMap = {
  LayoutDashboard,
  Users,
  Shield,
  Building2,
  BookOpen,
  Layers,
  GraduationCap,
  Settings,
  FileText,
  Activity,
  Database,
  KeyRound,
  LifeBuoy,
  ChartBar,
  ClipboardList,
  ServerCog,
  Bell,
  ShieldCheck,
  TrendingUp,
  FileBarChart,
  ClipboardCheck,
  CalendarDays,
  CalendarCheck
}

export function NavMain({
  items,
  label = "Application",
}: {
  items: {
    title: string
    url?: string
    icon: string
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
  label?: string
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const Icon = iconMap[item.icon as keyof typeof iconMap]
            if (!item.items?.length) {
              // Leaf item: render as direct link without collapsible
              // Use item.url ?? '#' to avoid runtime errors if url is missing
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url ?? "#"}>
                      {Icon && <Icon className="shrink-0" />}
                      <span className="text-[12px]">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            }
            // Item with sub-items: use collapsible (url is ignored)
            return (
              <Collapsible
                key={item.title}
                asChild
                defaultOpen={item.isActive}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title}>
                      {Icon && <Icon className="shrink-0" />}
                      <span className="text-[12px]">{item.title}</span>
                      <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton asChild>
                            <a href={subItem.url}>
                              <span className="text-[12px]">{subItem.title}</span>
                            </a>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}