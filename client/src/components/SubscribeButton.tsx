import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Crown, Zap, Check, Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { UserProfile } from "@shared/schema";

export type PlanId = "starter" | "pro";

interface SubscribeButtonProps {
  planId?: PlanId;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  children?: React.ReactNode;
  showPlanSelector?: boolean;
}

const plans = {
  starter: {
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
      "Haftalık analiz raporları",
    ],
    icon: Zap,
  },
  pro: {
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
      "PDF/Excel dışa aktarma",
      "Öncelikli destek",
    ],
    icon: Crown,
  },
};

export function SubscribeButton({
  planId,
  variant = "default",
  size = "default",
  className = "",
  children,
  showPlanSelector = false,
}: SubscribeButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(planId || "starter");

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const currentTier = profile?.subscriptionTier || "free";
  const isPremium = currentTier !== "free";

  const handleCheckout = async (targetPlan: PlanId) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/subscriptions/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: targetPlan }),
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
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = () => {
    if (showPlanSelector) {
      setDialogOpen(true);
    } else if (planId) {
      handleCheckout(planId);
    } else {
      setDialogOpen(true);
    }
  };

  if (isPremium && !showPlanSelector) {
    return (
      <Button variant="secondary" size={size} className={className} disabled>
        <Check className="w-4 h-4 mr-2" />
        {currentTier === "pro" ? "Pro Üye" : "Premium Üye"}
      </Button>
    );
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={handleClick}
        disabled={isLoading}
        data-testid="button-subscribe"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Yükleniyor...
          </>
        ) : children ? (
          children
        ) : (
          <>
            <Crown className="w-4 h-4 mr-2" />
            Premium'a Geç
          </>
        )}
      </Button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              Premium Plana Yükselt
            </DialogTitle>
            <DialogDescription>
              Sağlık ve fitness hedeflerinize daha hızlı ulaşın
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {(Object.keys(plans) as PlanId[]).map((key) => {
              const plan = plans[key];
              const Icon = plan.icon;
              const isSelected = selectedPlan === key;
              const isCurrent = currentTier === key;

              return (
                <Card
                  key={key}
                  className={`cursor-pointer transition-all ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/20"
                      : "hover-elevate"
                  } ${isCurrent ? "opacity-50" : ""}`}
                  onClick={() => !isCurrent && setSelectedPlan(key)}
                  data-testid={`plan-option-${key}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-full bg-primary/10">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{plan.name}</h3>
                            {key === "pro" && (
                              <Badge variant="secondary" className="text-xs">
                                En İyi Değer
                              </Badge>
                            )}
                            {isCurrent && (
                              <Badge variant="outline" className="text-xs">
                                Mevcut
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {plan.description}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          {plan.currency}
                          {plan.price}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {plan.period}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {plan.features.map((feature, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-1 text-sm"
                        >
                          <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                          <span className="text-xs">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button
              className="w-full"
              size="lg"
              onClick={() => handleCheckout(selectedPlan)}
              disabled={isLoading || currentTier === selectedPlan}
              data-testid="button-confirm-subscribe"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  İşleniyor...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  {plans[selectedPlan].currency}
                  {plans[selectedPlan].price}/ay ile Başla
                </>
              )}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              7 günlük ücretsiz deneme • İstediğiniz zaman iptal edin • Güvenli ödeme
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface PremiumFeatureGateProps {
  children: React.ReactNode;
  requiredTier?: "starter" | "pro";
  fallback?: React.ReactNode;
}

export function PremiumFeatureGate({
  children,
  requiredTier = "starter",
  fallback,
}: PremiumFeatureGateProps) {
  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const currentTier = (profile?.subscriptionTier || "free") as "free" | "starter" | "pro";
  const tierLevels: Record<"free" | "starter" | "pro", number> = { free: 0, starter: 1, pro: 2 };
  const hasAccess = tierLevels[currentTier] >= tierLevels[requiredTier];

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-muted/30 rounded-lg border border-dashed">
      <Lock className="w-8 h-8 mb-3 text-muted-foreground" />
      <h3 className="font-semibold mb-1">Premium Özellik</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Bu özelliğe erişmek için {requiredTier === "pro" ? "Pro" : "Premium"} planına yükseltin
      </p>
      <SubscribeButton planId={requiredTier} size="sm" />
    </div>
  );
}
