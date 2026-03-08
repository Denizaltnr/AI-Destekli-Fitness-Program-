import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import Meals from "@/pages/Meals";
import Workouts from "@/pages/Workouts";
import Profile from "@/pages/Profile";
import MealPlan from "@/pages/MealPlan";
import CreatePlan from "@/pages/CreatePlan";
import ShoppingList from "@/pages/ShoppingList";
import Subscription from "@/pages/Subscription";
import Admin from "@/pages/Admin";
import MarketProducts from "@/pages/MarketProducts";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import About from "@/pages/About";
import FAQ from "@/pages/FAQ";
import Blog from "@/pages/Blog";
import Programs from "@/pages/Programs";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Cookies from "@/pages/Cookies";
import NotFound from "@/pages/not-found";

function UserMenu() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = user.firstName && user.lastName 
    ? `${user.firstName[0]}${user.lastName[0]}` 
    : user.email?.substring(0, 2).toUpperCase() || "U";

  return (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || "User"} className="object-cover" />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <span className="text-sm font-medium hidden md:inline">
        {user.firstName || user.email}
      </span>
      <Button variant="ghost" size="icon" onClick={logout} data-testid="button-logout">
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full">
      <AppSidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <header className="sticky top-0 z-40 flex items-center justify-between h-14 px-4 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 gap-4">
          <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" data-testid="button-sidebar-toggle" />
          <UserMenu />
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

const publicPaths = [
  "/",
  "/login",
  "/register",
  "/hakkimizda",
  "/sss",
  "/blog",
  "/programlar",
  "/gizlilik-politikasi",
  "/kullanim-sartlari",
  "/cerez-politikasi",
];

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnTo = encodeURIComponent(location);
    return <Redirect to={`/login?returnTo=${returnTo}`} />;
  }

  return (
    <AuthenticatedLayout>
      <Component />
    </AuthenticatedLayout>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();
  
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const isPublicPath = publicPaths.includes(location);

  // If authenticated and on login/register, redirect to dashboard
  if (isAuthenticated && (location === "/login" || location === "/register")) {
    return <Redirect to="/dashboard" />;
  }

  // If on a public path, show public content (both auth and unauth users)
  if (isPublicPath) {
    // For root path, show dashboard if authenticated, home if not
    if (location === "/" && isAuthenticated) {
      return (
        <AuthenticatedLayout>
          <Dashboard />
        </AuthenticatedLayout>
      );
    }

    // Show public pages
    return (
      <div className="w-full">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/hakkimizda" component={About} />
          <Route path="/sss" component={FAQ} />
          <Route path="/blog" component={Blog} />
          <Route path="/programlar" component={Programs} />
          <Route path="/gizlilik-politikasi" component={Privacy} />
          <Route path="/kullanim-sartlari" component={Terms} />
          <Route path="/cerez-politikasi" component={Cookies} />
          <Route component={Home} />
        </Switch>
      </div>
    );
  }

  // Protected routes - require authentication
  return (
    <Switch>
      <Route path="/dashboard">{() => <ProtectedRoute component={Dashboard} />}</Route>
      <Route path="/profile">{() => <ProtectedRoute component={Profile} />}</Route>
      <Route path="/plan">{() => <ProtectedRoute component={MealPlan} />}</Route>
      <Route path="/create-plan">{() => <ProtectedRoute component={CreatePlan} />}</Route>
      <Route path="/shopping">{() => <ProtectedRoute component={ShoppingList} />}</Route>
      <Route path="/meals">{() => <ProtectedRoute component={Meals} />}</Route>
      <Route path="/workouts">{() => <ProtectedRoute component={Workouts} />}</Route>
      <Route path="/subscription">{() => <ProtectedRoute component={Subscription} />}</Route>
      <Route path="/market-products">{() => <ProtectedRoute component={MarketProducts} />}</Route>
      <Route path="/admin">{() => <ProtectedRoute component={Admin} />}</Route>
      <Route>{() => <ProtectedRoute component={NotFound} />}</Route>
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <AppContent />
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
