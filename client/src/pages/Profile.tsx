import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserProfileClientSchema, type UserProfile } from "@shared/schema";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Loader2, User, Scale, Target, Utensils, ShoppingCart, Bell, Save } from "lucide-react";

const formSchema = insertUserProfileClientSchema.extend({
  weight: z.coerce.number().min(20, "Kilo en az 20 kg olmalı").max(300, "Kilo en fazla 300 kg olabilir").optional().nullable(),
  height: z.coerce.number().min(100, "Boy en az 100 cm olmalı").max(250, "Boy en fazla 250 cm olabilir").optional().nullable(),
  age: z.coerce.number().min(13, "Yaş en az 13 olmalı").max(120, "Yaş en fazla 120 olabilir").optional().nullable(),
  targetWeight: z.coerce.number().min(30, "Hedef kilo en az 30 kg olmalı").max(250, "Hedef kilo en fazla 250 kg olabilir").optional().nullable(),
  dailyCalorieTarget: z.coerce.number().min(800, "Günlük kalori en az 800 olmalı").max(6000, "Günlük kalori en fazla 6000 olabilir").optional().nullable(),
  weeklyWorkoutTarget: z.coerce.number().min(0, "Haftalık antrenman en az 0 olmalı").max(14, "Haftalık antrenman en fazla 14 olabilir").optional().nullable(),
  budgetTry: z.coerce.number().min(0, "Bütçe 0 veya daha fazla olmalı").optional().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

const markets = [
  { id: "migros", name: "Migros" },
  { id: "bim", name: "BİM" },
  { id: "a101", name: "A101" },
  { id: "sok", name: "ŞOK" },
  { id: "carrefour", name: "CarrefourSA" },
  { id: "macro", name: "Macro Center" },
];

const dietTypes = [
  { id: "omnivore", name: "Omnivor (Her şey)" },
  { id: "vegetarian", name: "Vejetaryen" },
  { id: "vegan", name: "Vegan" },
  { id: "keto", name: "Ketojenik" },
  { id: "paleo", name: "Paleo" },
  { id: "mediterranean", name: "Akdeniz Diyeti" },
];

const dietPreferenceOptions = [
  "Az Yağlı",
  "Az Tuzlu",
  "Az Şekerli",
  "Yüksek Protein",
  "Yüksek Lif",
  "Organik",
  "Ev Yapımı",
  "Pratik Tarifler",
];

const goals = [
  { id: "lose", name: "Kilo Vermek" },
  { id: "maintain", name: "Kilo Korumak" },
  { id: "gain", name: "Kilo Almak" },
  { id: "muscle", name: "Kas Kazanmak" },
];

const fitnessGoals = [
  { id: "strength", name: "Güç Artışı" },
  { id: "endurance", name: "Dayanıklılık" },
  { id: "flexibility", name: "Esneklik" },
  { id: "cardio", name: "Kardio/Kondisyon" },
  { id: "balance", name: "Dengeli Fitness" },
];

const activityLevels = [
  { id: "sedentary", name: "Hareketsiz (Masa başı)" },
  { id: "light", name: "Hafif Aktif (Haftada 1-2 gün)" },
  { id: "moderate", name: "Orta Aktif (Haftada 3-5 gün)" },
  { id: "active", name: "Aktif (Haftada 6-7 gün)" },
  { id: "very_active", name: "Çok Aktif (Günde 2 kez)" },
];

const budgetPreferences = [
  { id: "economic", name: "Ekonomik" },
  { id: "moderate", name: "Orta" },
  { id: "premium", name: "Premium" },
];

const genders = [
  { id: "male", name: "Erkek" },
  { id: "female", name: "Kadın" },
  { id: "other", name: "Diğer" },
];

const commonAllergies = [
  "Gluten",
  "Süt Ürünleri",
  "Yumurta",
  "Fıstık",
  "Kabuklu Deniz Ürünleri",
  "Balık",
  "Soya",
  "Fındık",
];

export default function Profile() {
  const { toast } = useToast();
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);
  const [selectedDietPreferences, setSelectedDietPreferences] = useState<string[]>([]);

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      weight: null,
      height: null,
      age: null,
      gender: "",
      goal: "",
      fitnessGoal: "",
      dietType: "",
      dietPreferences: [],
      activityLevel: "",
      targetWeight: null,
      dailyCalorieTarget: null,
      weeklyWorkoutTarget: 3,
      allergies: [],
      budgetTry: null,
      budgetPreference: "",
      preferredMarkets: [],
      notificationsEmail: true,
      notificationsPush: true,
      subscriptionTier: "free",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        weight: profile.weight,
        height: profile.height,
        age: profile.age,
        gender: profile.gender || "",
        goal: profile.goal || "",
        fitnessGoal: profile.fitnessGoal || "",
        dietType: profile.dietType || "",
        dietPreferences: profile.dietPreferences || [],
        activityLevel: profile.activityLevel || "",
        targetWeight: profile.targetWeight,
        dailyCalorieTarget: profile.dailyCalorieTarget,
        weeklyWorkoutTarget: profile.weeklyWorkoutTarget ?? 3,
        allergies: profile.allergies || [],
        budgetTry: profile.budgetTry,
        budgetPreference: profile.budgetPreference || "",
        preferredMarkets: profile.preferredMarkets || [],
        notificationsEmail: profile.notificationsEmail ?? true,
        notificationsPush: profile.notificationsPush ?? true,
        subscriptionTier: profile.subscriptionTier || "free",
      });
      setSelectedAllergies(profile.allergies || []);
      setSelectedMarkets(profile.preferredMarkets || []);
      setSelectedDietPreferences(profile.dietPreferences || []);
    }
  }, [profile, form]);

  const updateProfileMutation = useMutation({
    mutationFn: (data: FormValues) =>
      apiRequest("PUT", "/api/profile", {
        ...data,
        allergies: selectedAllergies,
        preferredMarkets: selectedMarkets,
        dietPreferences: selectedDietPreferences,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({ title: "Kaydedildi", description: "Profiliniz güncellendi." });
    },
    onError: () => {
      toast({ title: "Hata", description: "Bir sorun oluştu, tekrar deneyin.", variant: "destructive" });
    },
  });

  const onSubmit = (data: FormValues) => {
    updateProfileMutation.mutate(data);
  };

  const toggleAllergy = (allergy: string) => {
    setSelectedAllergies(prev =>
      prev.includes(allergy)
        ? prev.filter(a => a !== allergy)
        : [...prev, allergy]
    );
  };

  const toggleMarket = (market: string) => {
    setSelectedMarkets(prev =>
      prev.includes(market)
        ? prev.filter(m => m !== market)
        : [...prev, market]
    );
  };

  const toggleDietPreference = (pref: string) => {
    setSelectedDietPreferences(prev =>
      prev.includes(pref)
        ? prev.filter(p => p !== pref)
        : [...prev, pref]
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight" data-testid="text-page-title">Profil Ayarları</h1>
        <p className="text-muted-foreground mt-1">Kişisel bilgilerinizi ve tercihlerinizi yönetin</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 md:space-y-6">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Fiziksel Bilgiler</CardTitle>
                  <CardDescription>Kilo, boy ve diğer temel bilgileriniz</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Kilo (kg)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="70" 
                        className="h-11"
                        {...field} 
                        value={field.value ?? ""} 
                        data-testid="input-weight"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Boy (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="175" 
                        className="h-11"
                        {...field} 
                        value={field.value ?? ""} 
                        data-testid="input-height"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Yaş</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="30" 
                        className="h-11"
                        {...field} 
                        value={field.value ?? ""} 
                        data-testid="input-age"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Cinsiyet</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger className="h-11" data-testid="select-gender">
                          <SelectValue placeholder="Seçiniz" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {genders.map(g => (
                          <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <Target className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <CardTitle className="text-lg">Hedefler ve Aktivite</CardTitle>
                  <CardDescription>Sağlık ve fitness hedefleriniz</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="goal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Kilo Hedefiniz</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger className="h-11" data-testid="select-goal">
                          <SelectValue placeholder="Seçiniz" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {goals.map(g => (
                          <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fitnessGoal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Fitness Hedefiniz</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger className="h-11" data-testid="select-fitness-goal">
                          <SelectValue placeholder="Seçiniz" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {fitnessGoals.map(g => (
                          <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="activityLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Aktivite Seviyesi</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger className="h-11" data-testid="select-activity-level">
                          <SelectValue placeholder="Seçiniz" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activityLevels.map(a => (
                          <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="targetWeight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Hedef Kilo (kg)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="65" 
                        className="h-11"
                        {...field} 
                        value={field.value ?? ""} 
                        data-testid="input-target-weight"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dailyCalorieTarget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Günlük Kalori Hedefi</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="2000" 
                        className="h-11"
                        {...field} 
                        value={field.value ?? ""} 
                        data-testid="input-daily-calorie-target"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="weeklyWorkoutTarget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Haftalık Antrenman Hedefi</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="3" 
                        className="h-11"
                        {...field} 
                        value={field.value ?? ""} 
                        data-testid="input-weekly-workout-target"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                  <Utensils className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <CardTitle className="text-lg">Diyet Tercihleri</CardTitle>
                  <CardDescription>Beslenme tercihleriniz ve kısıtlamalarınız</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <FormField
                control={form.control}
                name="dietType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Diyet Tipi</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger className="h-11" data-testid="select-diet-type">
                          <SelectValue placeholder="Seçiniz" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {dietTypes.map(d => (
                          <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <Label className="text-sm font-medium">Diyet Tercihleri</Label>
                <p className="text-sm text-muted-foreground mb-3">Beslenme tercihlerinizi seçin</p>
                <div className="flex flex-wrap gap-2">
                  {dietPreferenceOptions.map(pref => (
                    <Button
                      key={pref}
                      type="button"
                      variant={selectedDietPreferences.includes(pref) ? "default" : "outline"}
                      size="sm"
                      className="rounded-full"
                      onClick={() => toggleDietPreference(pref)}
                      data-testid={`button-diet-pref-${pref.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {pref}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Alerjiler</Label>
                <p className="text-sm text-muted-foreground mb-3">Alerji olduğunuz gıdaları seçin</p>
                <div className="flex flex-wrap gap-2">
                  {commonAllergies.map(allergy => (
                    <Button
                      key={allergy}
                      type="button"
                      variant={selectedAllergies.includes(allergy) ? "default" : "outline"}
                      size="sm"
                      className="rounded-full"
                      onClick={() => toggleAllergy(allergy)}
                      data-testid={`button-allergy-${allergy.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {allergy}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <ShoppingCart className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <CardTitle className="text-lg">Bütçe ve Market Tercihleri</CardTitle>
                  <CardDescription>Haftalık bütçeniz ve tercih ettiğiniz marketler</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="budgetTry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Haftalık Bütçe (TL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="500" 
                          className="h-11"
                          {...field} 
                          value={field.value ?? ""} 
                          data-testid="input-budget"
                        />
                      </FormControl>
                      <FormDescription className="text-xs">AI, bu bütçeye uygun plan oluşturacak</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="budgetPreference"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Bütçe Tercihi</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                        <FormControl>
                          <SelectTrigger className="h-11" data-testid="select-budget-preference">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {budgetPreferences.map(b => (
                            <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div>
                <Label className="text-sm font-medium">Tercih Edilen Marketler</Label>
                <p className="text-sm text-muted-foreground mb-3">Alışveriş yaptığınız marketleri seçin</p>
                <div className="flex flex-wrap gap-2">
                  {markets.map(market => (
                    <Button
                      key={market.id}
                      type="button"
                      variant={selectedMarkets.includes(market.id) ? "default" : "outline"}
                      size="sm"
                      className="rounded-full"
                      onClick={() => toggleMarket(market.id)}
                      data-testid={`button-market-${market.id}`}
                    >
                      {market.name}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <CardTitle className="text-lg">Bildirim Ayarları</CardTitle>
                  <CardDescription>Hangi bildirimleri almak istediğinizi seçin</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="notificationsEmail"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 rounded-xl bg-muted/30 hover:bg-muted/40 transition-colors">
                    <FormControl>
                      <Checkbox
                        checked={field.value ?? true}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-email-notifications"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="font-medium">E-posta Bildirimleri</FormLabel>
                      <FormDescription className="text-sm">Haftalık plan hatırlatmaları ve öneriler</FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notificationsPush"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 rounded-xl bg-muted/30 hover:bg-muted/40 transition-colors">
                    <FormControl>
                      <Checkbox
                        checked={field.value ?? true}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-push-notifications"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="font-medium">Push Bildirimleri</FormLabel>
                      <FormDescription className="text-sm">Öğün zamanı hatırlatmaları</FormDescription>
                    </div>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Button 
            type="submit" 
            className="w-full h-12 font-semibold gap-2"
            disabled={updateProfileMutation.isPending}
            data-testid="button-save-profile"
          >
            {updateProfileMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Kaydediliyor...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Profili Kaydet
              </>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
