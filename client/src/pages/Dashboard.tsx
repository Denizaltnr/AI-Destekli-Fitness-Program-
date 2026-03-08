import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserProgressClientSchema, type UserProgress, type PlanItem, type MealPlan, type UserProfile } from "@shared/schema";
import { z } from "zod";
import { 
  Plus, 
  TrendingDown, 
  TrendingUp,
  Apple, 
  Flame,
  Target,
  CheckCircle,
  Calendar,
  Utensils,
  ShoppingCart,
  FileDown,
  ChevronRight,
  Droplets,
  Brain,
  Loader2,
  Dumbbell,
  Sparkles
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, startOfWeek, addDays } from "date-fns";
import { tr } from "date-fns/locale";
import { useState } from "react";
import { Link } from "wouter";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from "recharts";

const formSchema = insertUserProgressClientSchema.extend({
  date: z.string().min(1, "Tarih gerekli"),
  weight: z.coerce.number().min(0).optional().nullable(),
  bodyFat: z.coerce.number().min(0).max(100).optional().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

const dayNamesTr = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const dailyLogSchema = z.object({
  caloriesConsumed: z.coerce.number().min(0, "Geçerli bir değer girin"),
  exerciseMinutes: z.coerce.number().min(0, "Geçerli bir değer girin"),
  waterGlasses: z.coerce.number().min(0).max(20, "Maksimum 20 bardak"),
});

type DailyLogValues = z.infer<typeof dailyLogSchema>;

export default function Dashboard() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dailyLogDialogOpen, setDailyLogDialogOpen] = useState(false);
  const [aiReviewLoading, setAiReviewLoading] = useState(false);
  const [aiReview, setAiReview] = useState<string | null>(null);
  const { toast } = useToast();
  const today = format(new Date(), 'yyyy-MM-dd');
  const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');

  const { data: progress = [] } = useQuery<UserProgress[]>({
    queryKey: ['/api/progress'],
  });

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ['/api/profile'],
  });

  const { data: currentPlan } = useQuery<MealPlan & { items: PlanItem[] }>({
    queryKey: ['/api/plan', weekStart],
    queryFn: async () => {
      const res = await fetch(`/api/plan?weekStart=${weekStart}`);
      if (!res.ok) return null;
      return res.json();
    },
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: today,
      weight: null,
      bodyFat: null,
      notes: "",
    },
  });

  const dailyLogForm = useForm<DailyLogValues>({
    resolver: zodResolver(dailyLogSchema),
    defaultValues: {
      caloriesConsumed: 0,
      exerciseMinutes: 0,
      waterGlasses: 8,
    },
  });

  const createProgressMutation = useMutation({
    mutationFn: (data: FormValues) => 
      apiRequest('POST', '/api/progress', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/progress'] });
      toast({ title: "Kaydedildi", description: "İlerleme kaydınız eklendi." });
      setDialogOpen(false);
      form.reset({ date: today, weight: null, bodyFat: null, notes: "" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Kayıt sırasında bir sorun oluştu.", variant: "destructive" });
    },
  });

  const toggleMealCompletedMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      apiRequest('PATCH', `/api/plan-item/${id}`, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/plan', weekStart] });
    },
  });

  const onSubmit = (data: FormValues) => {
    createProgressMutation.mutate(data);
  };

  const onDailyLogSubmit = (data: DailyLogValues) => {
    toast({ 
      title: "Kayıt alındı", 
      description: `${data.caloriesConsumed} kcal, ${data.exerciseMinutes} dk spor, ${data.waterGlasses} bardak su` 
    });
    setDailyLogDialogOpen(false);
  };

  const handleAiWeeklyReview = async () => {
    setAiReviewLoading(true);
    setAiReview(null);
    try {
      const res = await apiRequest('POST', '/api/ai/weekly-review', { weekStart });
      const data = await res.json();
      setAiReview(data.review || data.message || "Değerlendirme hazırlandı.");
      toast({ title: "AI Analizi", description: "Haftalık değerlendirme hazır." });
    } catch (error) {
      toast({ title: "Hata", description: "Değerlendirme alınamadı.", variant: "destructive" });
    } finally {
      setAiReviewLoading(false);
    }
  };

  const planItems = currentPlan?.items || [];
  const completedMeals = planItems.filter(item => item.completed).length;
  const totalMeals = planItems.length;
  const adherencePercent = totalMeals > 0 ? Math.round((completedMeals / totalMeals) * 100) : 0;

  const todayItems = planItems.filter(item => item.day === today);
  const todayCalories = todayItems.reduce((sum, item) => sum + item.calories, 0);
  const dailyTarget = profile?.dailyCalorieTarget || 2000;
  const caloriePercent = Math.min(100, Math.round((todayCalories / dailyTarget) * 100));

  const latestWeight = progress.length > 0 
    ? progress.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].weight 
    : null;

  const targetWeight = profile?.targetWeight;
  const startWeight = progress.length > 0 
    ? progress.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0].weight 
    : latestWeight;

  let weightProgress = 0;
  if (targetWeight && startWeight && latestWeight) {
    const totalToLose = startWeight - targetWeight;
    const lost = startWeight - latestWeight;
    weightProgress = Math.round((lost / totalToLose) * 100);
    if (weightProgress < 0) weightProgress = 0;
    if (weightProgress > 100) weightProgress = 100;
  }

  const weightChartData = progress
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-14)
    .map(entry => ({
      date: format(new Date(entry.date), 'd MMM', { locale: tr }),
      kilo: entry.weight,
      yag: entry.bodyFat,
    }));

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(new Date(weekStart), i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayItems = planItems.filter(item => item.day === dateStr);
    const completed = dayItems.filter(item => item.completed).length;
    const total = dayItems.length;
    const calories = dayItems.reduce((sum, item) => sum + item.calories, 0);
    return {
      day: dayNamesTr[i],
      date: dateStr,
      completed,
      total,
      calories,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      isToday: dateStr === today,
    };
  });

  const calorieChartData = weekDays.map(d => ({
    day: d.day,
    kalori: d.calories,
    hedef: dailyTarget,
  }));

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight" data-testid="text-dashboard-title">
            Haftalık Takip Paneli
          </h1>
          <p className="text-muted-foreground mt-1" data-testid="text-dashboard-subtitle">
            {format(new Date(), 'd MMMM yyyy, EEEE', { locale: tr })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Dialog open={dailyLogDialogOpen} onOpenChange={setDailyLogDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2" data-testid="button-daily-log">
                <Target className="w-4 h-4" />
                <span className="hidden sm:inline">Günlük Giriş</span>
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-daily-log">
              <DialogHeader>
                <DialogTitle>Günlük Kayıt</DialogTitle>
              </DialogHeader>
              <Form {...dailyLogForm}>
                <form onSubmit={dailyLogForm.handleSubmit(onDailyLogSubmit)} className="space-y-4">
                  <FormField
                    control={dailyLogForm.control}
                    name="caloriesConsumed"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Alınan Kalori (kcal)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="1800" {...field} data-testid="input-daily-calories" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={dailyLogForm.control}
                    name="exerciseMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Spor Süresi (dakika)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="45" {...field} data-testid="input-exercise-minutes" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={dailyLogForm.control}
                    name="waterGlasses"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Su Tüketimi (bardak)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="8" {...field} data-testid="input-water-glasses" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-2 justify-end pt-2">
                    <Button type="button" variant="outline" onClick={() => setDailyLogDialogOpen(false)}>
                      İptal
                    </Button>
                    <Button type="submit" data-testid="button-submit-daily-log">Kaydet</Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-add-progress">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">İlerleme Ekle</span>
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-add-progress">
              <DialogHeader>
                <DialogTitle>İlerleme Kaydı</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tarih</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-progress-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Kilo (kg)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1" 
                            placeholder="75.5" 
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                            data-testid="input-weight" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="bodyFat"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vücut Yağ Oranı (%)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1" 
                            placeholder="18.5" 
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                            data-testid="input-body-fat" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notlar</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Bugün kendimi nasıl hissediyorum..." 
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value || null)}
                            data-testid="textarea-progress-notes" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-2 justify-end pt-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel">
                      İptal
                    </Button>
                    <Button type="submit" disabled={createProgressMutation.isPending} data-testid="button-submit-progress">
                      {createProgressMutation.isPending ? "Kaydediliyor..." : "Kaydet"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Haftalık Uyum</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-bold tracking-tight" data-testid="text-adherence-percent">
              %{adherencePercent}
            </div>
            <Progress value={adherencePercent} className="mt-3 h-1.5" />
            <p className="text-xs text-muted-foreground mt-2">
              {completedMeals}/{totalMeals} öğün tamamlandı
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bugünkü Kalori</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Flame className="w-4 h-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-bold tracking-tight" data-testid="text-today-calories">
              {todayCalories.toLocaleString('tr-TR')}
            </div>
            <Progress value={caloriePercent} className="mt-3 h-1.5" />
            <p className="text-xs text-muted-foreground mt-2">
              Hedef: {dailyTarget.toLocaleString('tr-TR')} kcal
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Güncel Kilo</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              {latestWeight && targetWeight && latestWeight > targetWeight ? (
                <TrendingDown className="w-4 h-4 text-emerald-500" />
              ) : (
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-bold tracking-tight" data-testid="text-current-weight">
              {latestWeight ? `${latestWeight} kg` : "—"}
            </div>
            {targetWeight && (
              <>
                <Progress value={weightProgress} className="mt-3 h-1.5" />
                <p className="text-xs text-muted-foreground mt-2">
                  Hedef: {targetWeight} kg
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Su Tüketimi</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Droplets className="w-4 h-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-bold tracking-tight" data-testid="text-water-consumption">
              8 bardak
            </div>
            <Progress value={100} className="mt-3 h-1.5" />
            <p className="text-xs text-muted-foreground mt-2">
              Günlük hedef: 8 bardak (2L)
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 md:gap-6">
        <Card className="lg:col-span-2 bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Haftalık Öğün Takibi</CardTitle>
              <CardDescription>Bu haftaki öğün uyumunuz</CardDescription>
            </div>
            <Link href="/plan">
              <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-view-plan">
                Planı Gör
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2 mb-6">
              {weekDays.map((day, index) => (
                <div 
                  key={index} 
                  className={`text-center p-2.5 md:p-3 rounded-xl transition-colors ${
                    day.isToday 
                      ? 'bg-primary/10 ring-2 ring-primary/30' 
                      : 'bg-muted/30 hover:bg-muted/50'
                  }`}
                  data-testid={`day-progress-${day.day}`}
                >
                  <div className="text-xs font-medium text-muted-foreground mb-1">{day.day}</div>
                  <div className={`text-base md:text-lg font-bold ${
                    day.percent === 100 ? 'text-primary' : ''
                  }`}>
                    %{day.percent}
                  </div>
                  <div className="text-xs text-muted-foreground">{day.completed}/{day.total}</div>
                </div>
              ))}
            </div>

            {todayItems.length > 0 ? (
              <div className="space-y-2.5">
                <h4 className="font-medium text-sm text-muted-foreground mb-3">Bugünün Öğünleri</h4>
                {todayItems.map((item) => (
                  <div 
                    key={item.id} 
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                      item.completed 
                        ? 'bg-primary/5 border border-primary/10' 
                        : 'bg-muted/30 hover:bg-muted/40'
                    }`}
                  >
                    <Checkbox
                      checked={item.completed || false}
                      onCheckedChange={(checked) => 
                        toggleMealCompletedMutation.mutate({ id: item.id, completed: !!checked })
                      }
                      data-testid={`checkbox-meal-${item.id}`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="text-xs shrink-0">{item.mealType}</Badge>
                        <span className={`font-medium truncate ${item.completed ? 'line-through text-muted-foreground' : ''}`}>
                          {item.name}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {item.calories} kcal • P: {item.protein}g • K: {item.carbs}g • Y: {item.fats}g
                      </p>
                    </div>
                    {item.completed && (
                      <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            ) : currentPlan ? (
              <div className="text-center py-10 text-muted-foreground">
                <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Bugün için öğün planlanmamış</p>
              </div>
            ) : (
              <div className="text-center py-10">
                <Utensils className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
                <p className="text-sm text-muted-foreground mb-4">Henüz bir yemek planınız yok</p>
                <Link href="/create-plan">
                  <Button className="gap-2" data-testid="button-create-plan">
                    <Plus className="w-4 h-4" />
                    Plan Oluştur
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">Hızlı Erişim</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/plan">
              <Button variant="ghost" className="w-full justify-start gap-3 h-11" data-testid="link-meal-plan">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-primary" />
                </div>
                Haftalık Yemek Planı
              </Button>
            </Link>
            <Link href="/shopping">
              <Button variant="ghost" className="w-full justify-start gap-3 h-11" data-testid="link-shopping">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4 text-orange-500" />
                </div>
                Alışveriş Listesi
              </Button>
            </Link>
            <Link href="/meals">
              <Button variant="ghost" className="w-full justify-start gap-3 h-11" data-testid="link-meals">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <Apple className="w-4 h-4 text-emerald-500" />
                </div>
                Öğün Takibi
              </Button>
            </Link>
            <Link href="/workouts">
              <Button variant="ghost" className="w-full justify-start gap-3 h-11" data-testid="link-workouts">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Dumbbell className="w-4 h-4 text-purple-500" />
                </div>
                Antrenman Takibi
              </Button>
            </Link>
            {currentPlan && (
              <a href={`/api/plans/${currentPlan.id}/export?format=pdf`} target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" className="w-full justify-start gap-3 h-11" data-testid="button-export-pdf">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <FileDown className="w-4 h-4 text-blue-500" />
                  </div>
                  PDF İndir
                </Button>
              </a>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <CardTitle className="text-lg">AI Haftalık Değerlendirme</CardTitle>
              <CardDescription>Yapay zeka ile performans analizi</CardDescription>
            </div>
          </div>
          <Button 
            onClick={handleAiWeeklyReview} 
            disabled={aiReviewLoading}
            className="gap-2 shrink-0"
            data-testid="button-ai-review"
          >
            {aiReviewLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analiz Ediliyor...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4" />
                Değerlendir
              </>
            )}
          </Button>
        </CardHeader>
        {aiReview && (
          <CardContent>
            <div className="p-4 bg-purple-500/5 rounded-xl border border-purple-500/10">
              <p className="text-sm whitespace-pre-wrap leading-relaxed" data-testid="text-ai-review">{aiReview}</p>
            </div>
          </CardContent>
        )}
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Haftalık Kalori Grafiği</CardTitle>
          <CardDescription>Günlük kalori alımı vs hedef</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[220px] md:h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={calorieChartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(value) => `${value}`}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600, marginBottom: '4px' }}
                  formatter={(value: number, name: string) => [
                    `${value} kcal`, 
                    name === 'kalori' ? 'Alınan' : 'Hedef'
                  ]}
                />
                <Bar dataKey="kalori" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                <Bar dataKey="hedef" fill="hsl(var(--muted))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {weightChartData.length > 1 && (
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">Kilo Takibi</CardTitle>
            <CardDescription>Son 14 günlük kilo değişimi</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] md:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weightChartData}>
                  <defs>
                    <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    domain={['dataMin - 1', 'dataMax + 1']}
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => `${value} kg`}
                    axisLine={false}
                    tickLine={false}
                    width={50}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600, marginBottom: '4px' }}
                    formatter={(value: number) => [`${value} kg`, 'Kilo']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="kilo" 
                    stroke="hsl(var(--primary))" 
                    fillOpacity={1}
                    fill="url(#colorWeight)"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {progress.length > 0 && (
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">İlerleme Geçmişi</CardTitle>
            <CardDescription>Son kayıtlarınız</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {progress
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 7)
                .map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-3.5 bg-muted/30 hover:bg-muted/40 rounded-xl transition-colors">
                  <div>
                    <p className="font-medium">{format(new Date(entry.date), 'd MMMM yyyy', { locale: tr })}</p>
                    {entry.notes && (
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{entry.notes}</p>
                    )}
                  </div>
                  <div className="text-right">
                    {entry.weight && <p className="font-semibold">{entry.weight} kg</p>}
                    {entry.bodyFat && <p className="text-sm text-muted-foreground">{entry.bodyFat}% yağ</p>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
