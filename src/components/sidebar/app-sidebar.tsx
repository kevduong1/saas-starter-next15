"use client"

import * as React from "react"
import {
  BookOpen,
  Command,
  Frame,
  LayoutDashboard,
  LifeBuoy,
  Map,
  PieChart,
  Send,
  SquareTerminal,
  Trophy,
  TrendingUp,
  Activity,
  BarChart3,
  Info,
} from "lucide-react"

import { NavMain } from "@/components/sidebar/nav-main"
import { NavProjects } from "@/components/sidebar/nav-projects"
import { NavSecondary } from "@/components/sidebar/nav-secondary"
import { NavUser } from "@/components/sidebar/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const data = {
  user: {
    name: "Crypto Analyst",
    email: "analyst@cryptotraders.com",
    avatar: "/avatars/user.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: LayoutDashboard,
      isActive: true,
      items: [
        {
          title: "Overview",
          url: "/",
        },
        {
          title: "Market Stats",
          url: "/#stats",
        }
      ],
    },
    {
      title: "Traders",
      url: "/traders",
      icon: Trophy,
      items: [
        {
          title: "Leaderboard",
          url: "/traders",
        },
        {
          title: "Top Performers",
          url: "/traders#top",
        },
        {
          title: "Rising Stars",
          url: "/traders#rising",
        }
      ],
    },
    {
      title: "Analytics",
      url: "#",
      icon: BarChart3,
      items: [
        {
          title: "Performance Trends",
          url: "#",
        },
        {
          title: "Strategy Analysis",
          url: "#",
        },
        {
          title: "Market Insights",
          url: "#",
        }
      ],
    },
  ],
  navSecondary: [
    {
      title: "Methodology",
      url: "#",
      icon: Info,
    },
    {
      title: "Support",
      url: "#",
      icon: LifeBuoy,
    },
  ],
  projects: [
    {
      name: "DeFi Traders",
      url: "#",
      icon: Frame,
    },
    {
      name: "NFT Traders",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Meme Coin Traders",
      url: "#",
      icon: TrendingUp,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Trophy className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Crypto Traders</span>
                  <span className="truncate text-xs">Rankings Platform</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
