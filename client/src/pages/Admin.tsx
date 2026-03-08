import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Users, 
  Crown, 
  Utensils, 
  TrendingUp, 
  Calendar,
  CheckCircle,
  AlertCircle,
  Activity,
  Zap,
  Star,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { User, UserProfile, AnalyticsEvent } from "@shared/schema";

interface AdminStats {
  users: {
    total: number;
    bySubscription: { tier: string; count: number }[];
  };
  plans: {
    totalPlans: number;
    totalItems: number;
    completedItems: number;
  };
  events: { eventType: string; count: number }[];
  daily: { date: string; plans: number; completions: number; users: number }[];
}

const tierLabels: Record<string, string> = {
  free: "Ücretsiz",
  starter: "Başlangıç",
  pro: "Pro",
};

const tierColors: Record<string, string> = {
  free: "#94a3b8",
  starter: "#3b82f6",
  pro: "#f59e0b",
};

const eventTypeLabels: Record<string, string> = {
  plan_created: "Plan Oluşturuldu",
  meal_completed: "Öğün Tamamlandı",
  subscription_started: "Abonelik Başladı",
  profile_updated: "Profil Güncellendi",
  workout_logged: "Antrenman Kaydedildi",
  progress_logged: "İlerleme Kaydedildi",
};

export default function Admin() {
  const { data: adminCheck, isLoading: checkingAdmin } = useQuery<{ isAdmin: boolean }>({
    queryKey: ["/api/admin/check"],
  });

  const { data: stats, isLoading: loadingStats } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: users = [], isLoading: loadingUsers } = useQuery<(User & { profile?: UserProfile })[]>({
    queryKey: ["/api/admin/users"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: events = [], isLoading: loadingEvents } = useQuery<AnalyticsEvent[]>({
    queryKey: ["/api/admin/events"],
    enabled: adminCheck?.isAdmin === true,
  });

  if (checkingAdmin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Activity className="w-8 h-8 animate-spin mx-auto mb-2 text-primary" />
          <p className="text-muted-foreground">Yetki kontrol ediliyor...</p>
        </div>
      </div>
    );
  }

  if (!adminCheck?.isAdmin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-destructive" />
          <h2 className="text-xl font-semibold mb-2">Erişim Engellendi</h2>
          <p className="text-muted-foreground">
            Bu sayfaya erişim yetkiniz bulunmamaktadır.
          </p>
        </div>
      </div>
    );
  }

  const completionRate = stats?.plans.totalItems 
    ? Math.round((stats.plans.completedItems / stats.plans.totalItems) * 100)
    : 0;

  const subscriptionData = stats?.users.bySubscription.map(s => ({
    name: tierLabels[s.tier] || s.tier,
    value: s.count,
    color: tierColors[s.tier] || "#6b7280",
  })) || [];

  const dailyChartData = stats?.daily.map(d => ({
    ...d,
    date: format(new Date(d.date), "d MMM", { locale: tr }),
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-admin-title">
          Yönetim Paneli
        </h1>
        <p className="text-muted-foreground">
          Platform istatistikleri ve kullanıcı yönetimi
        </p>
      </div>

      {loadingStats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Kullanıcı</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-users">
                {stats?.users.total.toLocaleString("tr-TR")}
              </div>
              <p className="text-xs text-muted-foreground">
                Kayıtlı kullanıcı sayısı
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Plan</CardTitle>
              <Utensils className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-plans">
                {stats?.plans.totalPlans.toLocaleString("tr-TR")}
              </div>
              <p className="text-xs text-muted-foreground">
                Oluşturulan yemek planı
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tamamlanan Öğün</CardTitle>
              <CheckCircle className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-completed-meals">
                {stats?.plans.completedItems.toLocaleString("tr-TR")}
              </div>
              <p className="text-xs text-muted-foreground">
                %{completionRate} tamamlanma oranı
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Premium Üye</CardTitle>
              <Crown className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-premium-users">
                {(stats?.users.bySubscription
                  .filter(s => s.tier !== "free")
                  .reduce((sum, s) => sum + s.count, 0) || 0
                ).toLocaleString("tr-TR")}
              </div>
              <p className="text-xs text-muted-foreground">
                Ücretli abonelik
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="analytics" className="space-y-4">
        <TabsList>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            <TrendingUp className="w-4 h-4 mr-2" />
            Analitik
          </TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">
            <Users className="w-4 h-4 mr-2" />
            Kullanıcılar
          </TabsTrigger>
          <TabsTrigger value="events" data-testid="tab-events">
            <Activity className="w-4 h-4 mr-2" />
            Olaylar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Günlük Aktivite</CardTitle>
                <CardDescription>Son 14 günlük plan ve tamamlama istatistikleri</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingStats ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dailyChartData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                          fontSize={12}
                        />
                        <YAxis 
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                          fontSize={12}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="plans" 
                          name="Planlar"
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="completions" 
                          name="Tamamlamalar"
                          stroke="#22c55e" 
                          strokeWidth={2}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="users" 
                          name="Yeni Kullanıcı"
                          stroke="#f59e0b" 
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Abonelik Dağılımı</CardTitle>
                <CardDescription>Kullanıcıların plan türlerine göre dağılımı</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingStats ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={subscriptionData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {subscriptionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Olay İstatistikleri</CardTitle>
              <CardDescription>Son 30 günde gerçekleşen olaylar</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingStats ? (
                <Skeleton className="h-[200px] w-full" />
              ) : (
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={stats?.events.map(e => ({
                        name: eventTypeLabels[e.eventType] || e.eventType,
                        count: e.count,
                      })) || []}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis 
                        type="category" 
                        dataKey="name" 
                        width={150}
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        fontSize={12}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="count" name="Sayı" fill="hsl(var(--primary))" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Kullanıcı Listesi</CardTitle>
              <CardDescription>
                Tüm kayıtlı kullanıcılar ({users.length} kullanıcı)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingUsers ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Kullanıcı</TableHead>
                        <TableHead>E-posta</TableHead>
                        <TableHead>Abonelik</TableHead>
                        <TableHead>Hedef</TableHead>
                        <TableHead>Kayıt Tarihi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={user.profileImageUrl || undefined} />
                                <AvatarFallback>
                                  {(user.firstName?.[0] || user.email?.[0] || "U").toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">
                                  {user.firstName} {user.lastName}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {user.email || "-"}
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={user.profile?.subscriptionTier === "pro" ? "default" : 
                                      user.profile?.subscriptionTier === "starter" ? "secondary" : "outline"}
                            >
                              {user.profile?.subscriptionTier === "pro" && <Crown className="w-3 h-3 mr-1" />}
                              {user.profile?.subscriptionTier === "starter" && <Zap className="w-3 h-3 mr-1" />}
                              {user.profile?.subscriptionTier === "free" && <Star className="w-3 h-3 mr-1" />}
                              {tierLabels[user.profile?.subscriptionTier || "free"]}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {user.profile?.goal ? (
                              <span className="text-sm">
                                {user.profile.goal === "lose" ? "Kilo Ver" :
                                 user.profile.goal === "gain" ? "Kilo Al" :
                                 user.profile.goal === "maintain" ? "Koru" : user.profile.goal}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {user.createdAt 
                              ? format(new Date(user.createdAt), "d MMM yyyy", { locale: tr })
                              : "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events">
          <Card>
            <CardHeader>
              <CardTitle>Son Olaylar</CardTitle>
              <CardDescription>
                Platform üzerindeki son aktiviteler
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingEvents ? (
                <div className="space-y-4">
                  {[...Array(10)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : events.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>Henüz kayıtlı olay yok</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {events.slice(0, 50).map((event) => (
                    <div 
                      key={event.id} 
                      className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                      data-testid={`event-row-${event.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-primary/10">
                          <Activity className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {eventTypeLabels[event.eventType] || event.eventType}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Kullanıcı: {event.userId?.slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {event.createdAt 
                          ? format(new Date(event.createdAt), "d MMM HH:mm", { locale: tr })
                          : "-"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
