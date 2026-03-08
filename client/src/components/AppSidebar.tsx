import { Home, Apple, Activity, TrendingUp, ChefHat, ShoppingCart, User, CreditCard, Shield, Leaf, Store } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

const mainItems = [
  {
    title: "Kontrol Paneli",
    url: "/dashboard",
    icon: Home,
  },
  {
    title: "Haftalık Plan",
    url: "/plan",
    icon: ChefHat,
  },
  {
    title: "Alışveriş Listesi",
    url: "/shopping",
    icon: ShoppingCart,
  },
  {
    title: "Market Ürünleri",
    url: "/market-products",
    icon: Store,
  },
];

const trackingItems = [
  {
    title: "Beslenme",
    url: "/meals",
    icon: Apple,
  },
  {
    title: "Antrenmanlar",
    url: "/workouts",
    icon: Activity,
  },
  {
    title: "İlerleme",
    url: "/dashboard",
    icon: TrendingUp,
  },
];

const settingsItems = [
  {
    title: "Profil",
    url: "/profile",
    icon: User,
  },
  {
    title: "Abonelik",
    url: "/subscription",
    icon: CreditCard,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  
  const { data: adminCheck } = useQuery<{ isAdmin: boolean }>({
    queryKey: ["/api/admin/check"],
  });

  return (
    <Sidebar className="border-r border-border/50">
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 group" data-testid="link-sidebar-logo">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105">
            <span className="text-primary-foreground font-bold text-sm">TR</span>
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm leading-tight">TR Diyet</span>
            <span className="text-xs text-muted-foreground leading-tight">& Fitness</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 mb-1">
            Ana Menü
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {mainItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.url || (item.url === "/dashboard" && location === "/");
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      data-active={isActive}
                      className={`rounded-lg px-3 py-2.5 transition-colors ${
                        isActive 
                          ? 'bg-primary/10 text-primary font-medium' 
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                      }`}
                    >
                      <Link href={item.url} data-testid={`link-sidebar-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <Icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 mb-1">
            Takip
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {trackingItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.url && item.url !== "/dashboard";
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      data-active={isActive}
                      className={`rounded-lg px-3 py-2.5 transition-colors ${
                        isActive 
                          ? 'bg-primary/10 text-primary font-medium' 
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                      }`}
                    >
                      <Link href={item.url} data-testid={`link-sidebar-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <Icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-2 pb-4">
        <SidebarMenu className="gap-0.5">
          {settingsItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.url;
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton 
                  asChild 
                  data-active={isActive}
                  className={`rounded-lg px-3 py-2.5 transition-colors ${
                    isActive 
                      ? 'bg-primary/10 text-primary font-medium' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <Link href={item.url} data-testid={`link-sidebar-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                    <Icon className="w-4 h-4" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
          {adminCheck?.isAdmin && (
            <SidebarMenuItem>
              <SidebarMenuButton 
                asChild 
                data-active={location === "/admin"}
                className={`rounded-lg px-3 py-2.5 transition-colors ${
                  location === "/admin" 
                    ? 'bg-primary/10 text-primary font-medium' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <Link href="/admin" data-testid="link-sidebar-admin">
                  <Shield className="w-4 h-4" />
                  <span>Yönetim</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
