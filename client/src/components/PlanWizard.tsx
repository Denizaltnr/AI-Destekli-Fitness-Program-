import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { 
  User, 
  Utensils, 
  Wallet, 
  AlertTriangle, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight,
  Loader2,
  Sparkles
} from "lucide-react";
import { format, startOfWeek, addDays } from "date-fns";
import { tr } from "date-fns/locale";

const goals = [
  { id: "lose", name: "Kilo Vermek", description: "Kalori açığı ile sağlıklı kilo kaybı" },
  { id: "maintain", name: "Kilo Korumak", description: "Mevcut kilonuzu koruyun" },
  { id: "gain", name: "Kilo Almak", description: "Sağlıklı şekilde kilo alın" },
  { id: "muscle", name: "Kas Kazanmak", description: "Kas kütlesi artışı için beslenme" },
];

const dietTypes = [
  { id: "omnivore", name: "Omnivor", description: "Et ve sebze içeren normal beslenme" },
  { id: "vegetarian", name: "Vejetaryen", description: "Et içermeyen beslenme" },
  { id: "vegan", name: "Vegan", description: "Hayvansal ürün içermeyen beslenme" },
  { id: "keto", name: "Ketojenik", description: "Düşük karbonhidrat, yüksek yağ" },
  { id: "paleo", name: "Paleo", description: "İşlenmemiş doğal gıdalar" },
  { id: "mediterranean", name: "Akdeniz", description: "Zeytinyağı ve sebze ağırlıklı" },
];

const markets = [
  { id: "migros", name: "Migros" },
  { id: "bim", name: "BİM" },
  { id: "a101", name: "A101" },
  { id: "sok", name: "ŞOK" },
  { id: "carrefour", name: "CarrefourSA" },
  { id: "macro", name: "Macro Center" },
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

const mealFrequencies = [
  { id: "3", name: "3 Öğün", description: "Kahvaltı, öğle, akşam" },
  { id: "4", name: "4 Öğün", description: "3 ana öğün + 1 atıştırmalık" },
  { id: "5", name: "5 Öğün", description: "3 ana öğün + 2 atıştırmalık" },
];

interface WizardData {
  weight: number | null;
  height: number | null;
  age: number | null;
  gender: string;
  goal: string;
  dietType: string;
  mealFrequency: string;
  budgetTry: number | null;
  preferredMarkets: string[];
  allergies: string[];
  excludedFoods: string;
}

const initialData: WizardData = {
  weight: null,
  height: null,
  age: null,
  gender: "",
  goal: "",
  dietType: "",
  mealFrequency: "4",
  budgetTry: null,
  preferredMarkets: [],
  allergies: [],
  excludedFoods: "",
};

const steps = [
  { id: 1, title: "Profil", icon: User },
  { id: 2, title: "Diyet", icon: Utensils },
  { id: 3, title: "Bütçe", icon: Wallet },
  { id: 4, title: "Alerjiler", icon: AlertTriangle },
  { id: 5, title: "Onay", icon: CheckCircle },
];

export default function PlanWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<WizardData>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");
  const weekEnd = format(addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), 6), "d MMMM", { locale: tr });

  const generatePlanMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PUT", "/api/profile", {
        weight: data.weight,
        height: data.height,
        age: data.age,
        gender: data.gender,
        goal: data.goal,
        dietType: data.dietType,
        mealFrequency: parseInt(data.mealFrequency),
        budgetTry: data.budgetTry,
        preferredMarkets: data.preferredMarkets,
        allergies: data.allergies,
      });

      return apiRequest("POST", "/api/plan/generate", { weekStart });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plan"] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({
        title: "Plan Oluşturuldu!",
        description: "Haftalık yemek planınız hazır.",
      });
      setLocation("/plan");
    },
    onError: (error: any) => {
      toast({
        title: "Hata",
        description: error.message || "Plan oluşturulurken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!data.weight || data.weight < 30 || data.weight > 300) {
          newErrors.weight = "Geçerli bir kilo girin (30-300 kg)";
        }
        if (!data.height || data.height < 100 || data.height > 250) {
          newErrors.height = "Geçerli bir boy girin (100-250 cm)";
        }
        if (!data.age || data.age < 13 || data.age > 100) {
          newErrors.age = "Geçerli bir yaş girin (13-100)";
        }
        if (!data.gender) {
          newErrors.gender = "Cinsiyet seçiniz";
        }
        break;
      case 2:
        if (!data.goal) {
          newErrors.goal = "Hedef seçiniz";
        }
        if (!data.dietType) {
          newErrors.dietType = "Diyet tipi seçiniz";
        }
        break;
      case 3:
        if (!data.budgetTry || data.budgetTry < 100) {
          newErrors.budgetTry = "En az 100 TL bütçe girin";
        }
        if (data.preferredMarkets.length === 0) {
          newErrors.preferredMarkets = "En az bir market seçiniz";
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const toggleMarket = (marketId: string) => {
    setData((prev) => ({
      ...prev,
      preferredMarkets: prev.preferredMarkets.includes(marketId)
        ? prev.preferredMarkets.filter((m) => m !== marketId)
        : [...prev.preferredMarkets, marketId],
    }));
  };

  const toggleAllergy = (allergy: string) => {
    setData((prev) => ({
      ...prev,
      allergies: prev.allergies.includes(allergy)
        ? prev.allergies.filter((a) => a !== allergy)
        : [...prev.allergies, allergy],
    }));
  };

  const progress = (currentStep / 5) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold" data-testid="text-wizard-title">Haftalık Plan Oluştur</h1>
        <p className="text-muted-foreground mt-2">
          {format(new Date(), "d MMMM", { locale: tr })} - {weekEnd} haftası için kişiselleştirilmiş plan
        </p>
      </div>

      <div className="flex justify-between items-center mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                currentStep >= step.id
                  ? "bg-primary border-primary text-primary-foreground"
                  : "border-muted-foreground/30 text-muted-foreground"
              }`}
              data-testid={`step-indicator-${step.id}`}
            >
              <step.icon className="w-5 h-5" />
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-12 md:w-20 h-0.5 mx-1 ${
                  currentStep > step.id ? "bg-primary" : "bg-muted-foreground/30"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <Progress value={progress} className="h-2" />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {(() => {
              const StepIcon = steps[currentStep - 1].icon;
              return <StepIcon className="h-5 w-5" />;
            })()}
            {steps[currentStep - 1].title}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && "Fiziksel bilgilerinizi girin"}
            {currentStep === 2 && "Beslenme tercihlerinizi seçin"}
            {currentStep === 3 && "Bütçe ve market tercihlerinizi belirleyin"}
            {currentStep === 4 && "Alerji ve istemediğiniz yiyecekleri belirtin"}
            {currentStep === 5 && "Bilgilerinizi kontrol edin ve planı oluşturun"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentStep === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="weight">Kilo (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="70"
                  value={data.weight ?? ""}
                  onChange={(e) => setData({ ...data, weight: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-wizard-weight"
                />
                {errors.weight && <p className="text-sm text-destructive">{errors.weight}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="height">Boy (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  placeholder="175"
                  value={data.height ?? ""}
                  onChange={(e) => setData({ ...data, height: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-wizard-height"
                />
                {errors.height && <p className="text-sm text-destructive">{errors.height}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Yaş</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="30"
                  value={data.age ?? ""}
                  onChange={(e) => setData({ ...data, age: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-wizard-age"
                />
                {errors.age && <p className="text-sm text-destructive">{errors.age}</p>}
              </div>

              <div className="space-y-2">
                <Label>Cinsiyet</Label>
                <Select value={data.gender} onValueChange={(value) => setData({ ...data, gender: value })}>
                  <SelectTrigger data-testid="select-wizard-gender">
                    <SelectValue placeholder="Seçiniz" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Erkek</SelectItem>
                    <SelectItem value="female">Kadın</SelectItem>
                    <SelectItem value="other">Diğer</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && <p className="text-sm text-destructive">{errors.gender}</p>}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label>Hedefiniz</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {goals.map((goal) => (
                    <div
                      key={goal.id}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                        data.goal === goal.id
                          ? "border-primary bg-primary/5"
                          : "border-muted hover-elevate"
                      }`}
                      onClick={() => setData({ ...data, goal: goal.id })}
                      data-testid={`button-goal-${goal.id}`}
                    >
                      <div className="font-medium">{goal.name}</div>
                      <div className="text-sm text-muted-foreground">{goal.description}</div>
                    </div>
                  ))}
                </div>
                {errors.goal && <p className="text-sm text-destructive">{errors.goal}</p>}
              </div>

              <div className="space-y-3">
                <Label>Diyet Tipi</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dietTypes.map((diet) => (
                    <div
                      key={diet.id}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                        data.dietType === diet.id
                          ? "border-primary bg-primary/5"
                          : "border-muted hover-elevate"
                      }`}
                      onClick={() => setData({ ...data, dietType: diet.id })}
                      data-testid={`button-diet-${diet.id}`}
                    >
                      <div className="font-medium">{diet.name}</div>
                      <div className="text-sm text-muted-foreground">{diet.description}</div>
                    </div>
                  ))}
                </div>
                {errors.dietType && <p className="text-sm text-destructive">{errors.dietType}</p>}
              </div>

              <div className="space-y-3">
                <Label>Günlük Öğün Sayısı</Label>
                <div className="grid grid-cols-3 gap-3">
                  {mealFrequencies.map((freq) => (
                    <div
                      key={freq.id}
                      className={`p-3 rounded-lg border-2 cursor-pointer text-center transition-colors ${
                        data.mealFrequency === freq.id
                          ? "border-primary bg-primary/5"
                          : "border-muted hover-elevate"
                      }`}
                      onClick={() => setData({ ...data, mealFrequency: freq.id })}
                      data-testid={`button-frequency-${freq.id}`}
                    >
                      <div className="font-medium">{freq.name}</div>
                      <div className="text-xs text-muted-foreground">{freq.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="budget">Haftalık Bütçe (TL)</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="500"
                  value={data.budgetTry ?? ""}
                  onChange={(e) => setData({ ...data, budgetTry: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-wizard-budget"
                />
                <p className="text-sm text-muted-foreground">
                  AI, bu bütçeye uygun maliyetli tarifler önerecek
                </p>
                {errors.budgetTry && <p className="text-sm text-destructive">{errors.budgetTry}</p>}
              </div>

              <div className="space-y-3">
                <Label>Tercih Ettiğiniz Marketler</Label>
                <p className="text-sm text-muted-foreground">
                  Alışveriş listesi bu marketlere göre hazırlanacak
                </p>
                <div className="flex flex-wrap gap-2">
                  {markets.map((market) => (
                    <Button
                      key={market.id}
                      type="button"
                      variant={data.preferredMarkets.includes(market.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleMarket(market.id)}
                      data-testid={`button-wizard-market-${market.id}`}
                    >
                      {market.name}
                    </Button>
                  ))}
                </div>
                {errors.preferredMarkets && <p className="text-sm text-destructive">{errors.preferredMarkets}</p>}
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label>Alerjileriniz</Label>
                <p className="text-sm text-muted-foreground">
                  Bu gıdalar tariflerde kullanılmayacak
                </p>
                <div className="flex flex-wrap gap-2">
                  {commonAllergies.map((allergy) => (
                    <Button
                      key={allergy}
                      type="button"
                      variant={data.allergies.includes(allergy) ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => toggleAllergy(allergy)}
                      data-testid={`button-wizard-allergy-${allergy.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {allergy}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="excluded">Diğer İstemediğiniz Yiyecekler</Label>
                <Input
                  id="excluded"
                  placeholder="Örn: Brokoli, karnabahar, kereviz"
                  value={data.excludedFoods}
                  onChange={(e) => setData({ ...data, excludedFoods: e.target.value })}
                  data-testid="input-wizard-excluded"
                />
                <p className="text-sm text-muted-foreground">
                  Virgülle ayırarak yazın
                </p>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="bg-muted/50 rounded-lg p-4 space-y-4">
                <h3 className="font-semibold">Plan Özeti</h3>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Kilo:</span>
                    <span className="ml-2 font-medium">{data.weight} kg</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Boy:</span>
                    <span className="ml-2 font-medium">{data.height} cm</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Yaş:</span>
                    <span className="ml-2 font-medium">{data.age}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Cinsiyet:</span>
                    <span className="ml-2 font-medium">
                      {data.gender === "male" ? "Erkek" : data.gender === "female" ? "Kadın" : "Diğer"}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div>
                    <span className="text-muted-foreground">Hedef:</span>
                    <span className="ml-2 font-medium">
                      {goals.find((g) => g.id === data.goal)?.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Diyet Tipi:</span>
                    <span className="ml-2 font-medium">
                      {dietTypes.find((d) => d.id === data.dietType)?.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Öğün Sayısı:</span>
                    <span className="ml-2 font-medium">{data.mealFrequency} öğün/gün</span>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div>
                    <span className="text-muted-foreground">Haftalık Bütçe:</span>
                    <span className="ml-2 font-medium">₺{data.budgetTry}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Marketler:</span>
                    <span className="ml-2 font-medium">
                      {data.preferredMarkets.map((m) => markets.find((mk) => mk.id === m)?.name).join(", ")}
                    </span>
                  </div>
                </div>

                {data.allergies.length > 0 && (
                  <div className="border-t pt-4">
                    <span className="text-muted-foreground">Alerjiler:</span>
                    <span className="ml-2 font-medium">{data.allergies.join(", ")}</span>
                  </div>
                )}
              </div>

              <div className="bg-primary/10 rounded-lg p-4 flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">AI ile Kişiselleştirilmiş Plan</p>
                  <p className="text-sm text-muted-foreground">
                    Yapay zeka, profilinize ve tercihlerinize göre 7 günlük öğün planı ve alışveriş listesi oluşturacak.
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 1}
          data-testid="button-wizard-prev"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Geri
        </Button>

        {currentStep < 5 ? (
          <Button onClick={nextStep} data-testid="button-wizard-next">
            İleri
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={() => generatePlanMutation.mutate()}
            disabled={generatePlanMutation.isPending}
            data-testid="button-wizard-generate"
          >
            {generatePlanMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Plan Oluşturuluyor...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Planı Oluştur
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
