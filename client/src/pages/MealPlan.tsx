import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { format, startOfWeek, addDays } from "date-fns";
import { tr } from "date-fns/locale";
import { Loader2, ChefHat, Clock, Flame, Sparkles, CheckCircle2 } from "lucide-react";
import type { MealPlan as MealPlanType, PlanItem, UserProfile } from "@shared/schema";

type PlanWithItems = MealPlanType & { items: PlanItem[] };

const dayNames = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

export default function MealPlan() {
  const { toast } = useToast();
  const today = new Date();
  const weekStart = format(startOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd");
  const [selectedDay, setSelectedDay] = useState(0);
  const [generatingProgress, setGeneratingProgress] = useState(0);

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const { data: plan, isLoading } = useQuery<PlanWithItems>({
    queryKey: ["/api/plan", weekStart],
    queryFn: () => fetch(`/api/plan?weekStart=${weekStart}`).then(res => res.json()),
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data?.status === "generating") {
        return 2000;
      }
      return false;
    },
  });

  useEffect(() => {
    if (plan?.status === "generating") {
      const interval = setInterval(() => {
        setGeneratingProgress(prev => {
          if (prev >= 90) return 90;
          return prev + Math.random() * 10;
        });
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setGeneratingProgress(0);
    }
  }, [plan?.status]);

  const generatePlanMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/plan/generate", { weekStart }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plan"] });
      toast({ title: "Plan oluşturuluyor", description: "AI haftalık planınızı hazırlıyor..." });
    },
    onError: (error: any) => {
      toast({ 
        title: "Hata", 
        description: error.message || "Plan oluşturulurken bir hata oluştu.", 
        variant: "destructive" 
      });
    },
  });

  const toggleCompleteMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      apiRequest("PATCH", `/api/plan-item/${id}`, { 
        completed, 
        completedAt: completed ? new Date().toISOString() : null 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plan"] });
    },
  });

  const getItemsForDay = (dayIndex: number): PlanItem[] => {
    if (!plan?.items) return [];
    const dayDate = format(addDays(startOfWeek(today, { weekStartsOn: 1 }), dayIndex), "yyyy-MM-dd");
    return plan.items.filter(item => item.day === dayDate);
  };

  const getMealTypeOrder = (mealType: string): number => {
    const order: Record<string, number> = {
      "Kahvaltı": 0,
      "Öğle Yemeği": 1,
      "Akşam Yemeği": 2,
      "Atıştırmalık": 3,
    };
    return order[mealType] ?? 4;
  };

  const dayItems = getItemsForDay(selectedDay).sort((a, b) => 
    getMealTypeOrder(a.mealType) - getMealTypeOrder(b.mealType)
  );

  const totalCalories = dayItems.reduce((sum, item) => sum + item.calories, 0);
  const completedItems = dayItems.filter(item => item.completed).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const needsProfile = !profile || !profile.dietType || !profile.goal;
  const isGenerating = plan?.status === "generating";
  const hasValidPlan = plan && plan.items && plan.items.length > 0 && plan.status === "active";
  const needsNewPlan = !plan || plan.status === "error" || (!plan.items || plan.items.length === 0) && plan.status !== "generating";

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Haftalık Öğün Planı</h1>
          <p className="text-muted-foreground">
            {format(startOfWeek(today, { weekStartsOn: 1 }), "d MMMM", { locale: tr })} - {" "}
            {format(addDays(startOfWeek(today, { weekStartsOn: 1 }), 6), "d MMMM yyyy", { locale: tr })}
          </p>
        </div>

        {needsNewPlan && !needsProfile && !isGenerating && (
          <Button
            onClick={() => generatePlanMutation.mutate()}
            disabled={generatePlanMutation.isPending}
            data-testid="button-generate-plan"
          >
            {generatePlanMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {plan?.status === "error" ? "Tekrar Dene" : "AI ile Plan Oluştur"}
          </Button>
        )}
        {isGenerating && (
          <Badge variant="secondary" className="animate-pulse">
            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
            Oluşturuluyor...
          </Badge>
        )}
      </div>

      {needsProfile && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
          <CardContent className="pt-6">
            <p className="text-yellow-700 dark:text-yellow-400">
              Lütfen önce profilinizi tamamlayın. Diyet tipi ve hedefinizi belirleyin.
            </p>
            <Button variant="outline" className="mt-4" asChild>
              <a href="/profile">Profili Düzenle</a>
            </Button>
          </CardContent>
        </Card>
      )}

      {isGenerating && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="relative mb-6">
              <ChefHat className="h-16 w-16 text-primary animate-pulse" />
              <Sparkles className="h-6 w-6 text-yellow-500 absolute -top-1 -right-1 animate-bounce" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Plan Oluşturuluyor</h3>
            <p className="text-muted-foreground text-center mb-6">
              AI sizin için kişiselleştirilmiş 7 günlük yemek planı hazırlıyor...
            </p>
            <div className="w-full max-w-md space-y-2">
              <Progress value={generatingProgress} className="h-2" />
              <p className="text-sm text-muted-foreground text-center">
                Bu işlem 30-60 saniye sürebilir
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {needsNewPlan && !needsProfile && !isGenerating && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ChefHat className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              {plan?.status === "error" ? "Plan Oluşturulamadı" : "Henüz Plan Yok"}
            </h3>
            <p className="text-muted-foreground text-center mb-4">
              {plan?.status === "error" 
                ? "Önceki plan oluşturma sırasında bir hata oluştu. Lütfen tekrar deneyin."
                : "Bu hafta için bir öğün planınız yok. AI ile kişiselleştirilmiş bir plan oluşturun."}
            </p>
            <Button
              onClick={() => generatePlanMutation.mutate()}
              disabled={generatePlanMutation.isPending}
              data-testid="button-generate-plan-empty"
            >
              {generatePlanMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              {plan?.status === "error" ? "Tekrar Dene" : "Plan Oluştur"}
            </Button>
          </CardContent>
        </Card>
      )}

      {hasValidPlan && (
        <>
          <Tabs defaultValue="0" onValueChange={(v) => setSelectedDay(parseInt(v))}>
            <TabsList className="grid grid-cols-7 w-full">
              {dayNames.map((day, index) => (
                <TabsTrigger 
                  key={index} 
                  value={index.toString()}
                  className="text-xs md:text-sm"
                  data-testid={`tab-day-${index}`}
                >
                  <span className="hidden md:inline">{day}</span>
                  <span className="md:hidden">{day.slice(0, 3)}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {dayNames.map((_, index) => (
              <TabsContent key={index} value={index.toString()} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Flame className="h-3 w-3" />
                      {totalCalories} kcal
                    </Badge>
                    <Badge variant="outline" className="flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {completedItems}/{dayItems.length} tamamlandı
                    </Badge>
                  </div>
                </div>

                {dayItems.length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                      Bu gün için henüz öğün planlanmamış.
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {dayItems.map((item) => (
                      <Card 
                        key={item.id} 
                        className={item.completed ? "opacity-75 bg-muted/50" : ""}
                        data-testid={`card-meal-${item.id}`}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <Checkbox
                                checked={item.completed ?? false}
                                onCheckedChange={(checked) => 
                                  toggleCompleteMutation.mutate({ 
                                    id: item.id, 
                                    completed: checked as boolean 
                                  })
                                }
                                data-testid={`checkbox-complete-${item.id}`}
                              />
                              <div>
                                <CardTitle className={`text-lg ${item.completed ? "line-through" : ""}`}>
                                  {item.name}
                                </CardTitle>
                                <CardDescription>{item.mealType}</CardDescription>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {item.prepTimeMinutes && (
                                <Badge variant="secondary" className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {item.prepTimeMinutes} dk
                                </Badge>
                              )}
                              <Badge className="flex items-center gap-1">
                                <Flame className="h-3 w-3" />
                                {item.calories} kcal
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          {item.description && (
                            <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                          )}
                          <div className="flex gap-4 text-sm">
                            <span>Protein: {item.protein}g</span>
                            <span>Karb: {item.carbs}g</span>
                            <span>Yağ: {item.fats}g</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </>
      )}

      {plan && plan.status === "generating" && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
            <h3 className="text-xl font-semibold mb-2">Plan Oluşturuluyor</h3>
            <p className="text-muted-foreground text-center">
              AI sizin için kişiselleştirilmiş bir haftalık plan hazırlıyor...
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
