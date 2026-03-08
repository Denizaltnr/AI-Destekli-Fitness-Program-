import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Star, Zap, Loader2, CreditCard, Shield, X } from "lucide-react";
import type { UserProfile } from "@shared/schema";

const plans = [
  {
    id: "free",
    name: "Ücretsiz",
    price: 0,
    currency: "₺",
    period: "/ay",
    description: "Başlangıç için ideal",
    features: [
      "Günlük kalori takibi",
      "Manuel öğün kayıtları",
      "Temel ilerleme grafiği",
      "Haftalık 1 AI plan",
    ],
    limitations: [
      "Sınırlı AI önerileri",
      "Reklam destekli",
      "PDF dışa aktarma yok",
    ],
    icon: Star,
    popular: false,
    buttonText: "Mevcut Plan",
    color: "bg-slate-100 dark:bg-slate-900",
  },
  {
    id: "starter",
    name: "Başlangıç",
    price: 79,
    currency: "₺",
    period: "/ay",
    description: "Ciddi hedefler için",
    features: [
      "Sınırsız AI öğün planı",
      "Otomatik alışveriş listesi",
      "Market fiyat karşılaştırması",
      "Öğün hazırlık zamanlayıcısı",
      "Haftalık analiz raporları",
      "E-posta bildirimleri",
      "Reklamsız deneyim",
    ],
    limitations: [],
    icon: Zap,
    popular: true,
    buttonText: "Planı Seç",
    color: "bg-primary/5",
  },
  {
    id: "pro",
    name: "Pro",
    price: 149,
    currency: "₺",
    period: "/ay",
    description: "Maksimum sonuçlar için",
    features: [
      "Başlangıç planındaki tüm özellikler",
      "Kişiselleştirilmiş diyet koçu",
      "Antrenman planları",
      "Premium tarifler",
      "PDF/Excel dışa aktarma",
      "Öncelikli destek",
      "Aile planı (3 kişiye kadar)",
      "WhatsApp destek hattı",
    ],
    limitations: [],
    icon: Crown,
    popular: false,
    buttonText: "Planı Seç",
    color: "bg-amber-50 dark:bg-amber-950/20",
  },
];

export default function Subscription() {
  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const currentTier = profile?.subscriptionTier || "free";

  const handleUpgrade = async (planId: string) => {
    if (planId === "free") return;
    
    try {
      const response = await fetch("/api/subscriptions/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      
      const data = await response.json();
      
      if (data.url) {
        window.location.href = data.url;
      } else if (data.message) {
        alert(data.message);
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Ödeme sayfası açılırken bir hata oluştu.");
    }
  };

  const handleManageSubscription = async () => {
    try {
      const response = await fetch("/api/subscriptions/portal", {
        method: "POST",
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Portal error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="text-center">
        <Badge className="mb-4" variant="secondary">
          <Zap className="w-3 h-3 mr-1" />
          7 Gün Ücretsiz Dene
        </Badge>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">
          Sağlıklı Yaşam Hedefinize Ulaşın
        </h1>
        <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
          AI destekli kişiselleştirilmiş diyet planları, Türk mutfağına özel tarifler ve 
          market fiyatlarıyla alışveriş listeleri
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isCurrentPlan = currentTier === plan.id;
          const canUpgrade = plan.id !== "free" && currentTier !== plan.id && 
            (currentTier === "free" || (currentTier === "starter" && plan.id === "pro"));

          return (
            <Card 
              key={plan.id}
              className={`relative flex flex-col ${plan.popular ? "border-primary border-2 shadow-lg scale-105" : ""} ${isCurrentPlan ? "ring-2 ring-primary" : ""}`}
              data-testid={`card-plan-${plan.id}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 px-4">
                  En Popüler
                </Badge>
              )}

              {isCurrentPlan && (
                <Badge variant="secondary" className="absolute -top-3 right-4">
                  <Check className="w-3 h-3 mr-1" />
                  Mevcut
                </Badge>
              )}
              
              <CardHeader className={`text-center pb-2 rounded-t-lg ${plan.color}`}>
                <div className="mx-auto mb-4 p-3 rounded-full bg-background shadow-sm w-fit">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 pt-6">
                <div className="text-center mb-6">
                  <span className="text-4xl font-bold">{plan.currency}{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                  {plan.price > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      KDV dahil
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                  
                  {plan.limitations.map((limitation, index) => (
                    <div key={index} className="flex items-start gap-2 text-muted-foreground">
                      <X className="h-5 w-5 flex-shrink-0 mt-0.5 opacity-50" />
                      <span className="text-sm">{limitation}</span>
                    </div>
                  ))}
                </div>
              </CardContent>

              <CardFooter className="pt-4">
                <Button 
                  className="w-full"
                  size="lg"
                  variant={isCurrentPlan ? "secondary" : plan.popular ? "default" : "outline"}
                  disabled={isCurrentPlan || !canUpgrade && plan.id !== "free"}
                  onClick={() => handleUpgrade(plan.id)}
                  data-testid={`button-select-${plan.id}`}
                >
                  {isCurrentPlan ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Mevcut Planınız
                    </>
                  ) : canUpgrade ? (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      {plan.buttonText}
                    </>
                  ) : plan.id === "free" ? (
                    "Ücretsiz Başla"
                  ) : (
                    "Seçilemez"
                  )}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4" />
          <span>SSL ile güvenli ödeme</span>
        </div>
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4" />
          <span>Kredi kartı veya banka kartı</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>İstediğiniz zaman iptal</span>
        </div>
      </div>

      {currentTier !== "free" && (
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              Abonelik Yönetimi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <span className="text-sm">Mevcut Plan:</span>
              <Badge variant="default">
                {plans.find(p => p.id === currentTier)?.name || currentTier}
              </Badge>
            </div>
            {profile?.subscriptionExpiresAt && (
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <span className="text-sm">Yenileme Tarihi:</span>
                <span className="text-sm font-medium">
                  {new Date(profile.subscriptionExpiresAt).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  })}
                </span>
              </div>
            )}
            <Button 
              variant="outline" 
              className="w-full"
              onClick={handleManageSubscription}
              data-testid="button-manage-subscription"
            >
              Fatura ve Ödeme Yönetimi
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="text-center space-y-2">
        <p className="text-sm text-muted-foreground">
          Sorularınız mı var? <a href="mailto:destek@trdiyet.com" className="text-primary underline">destek@trdiyet.com</a>
        </p>
        <p className="text-xs text-muted-foreground">
          Ödemeler güvenli bir şekilde Stripe üzerinden işlenir.
        </p>
      </div>
    </div>
  );
}
