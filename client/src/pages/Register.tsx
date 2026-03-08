import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Lock, Eye, EyeOff, User, Check, X, Leaf, Shield } from "lucide-react";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/healthy_meal_prep_nutrition.png";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (element: HTMLElement | null, config: any) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export default function Register() {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const returnToRef = useRef("/dashboard");

  const searchParams = new URLSearchParams(window.location.search);
  const urlReturnTo = searchParams.get("returnTo");
  if (urlReturnTo) {
    returnToRef.current = urlReturnTo;
  }

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
    },
    mode: "onChange",
  });

  const password = form.watch("password");

  const passwordChecks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  };

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterInput) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Hesabınız oluşturuldu!",
        description: "Hoş geldiniz.",
      });
      const target = decodeURIComponent(returnToRef.current);
      window.location.href = target;
    },
    onError: (error: any) => {
      toast({
        title: "Kayıt başarısız",
        description: error.message || "Lütfen tekrar deneyin",
        variant: "destructive",
      });
    },
  });

  const googleMutation = useMutation({
    mutationFn: async (credential: string) => {
      const response = await apiRequest("POST", "/api/auth/google", { credential });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Hesabınız oluşturuldu!",
        description: "Google ile kayıt olundu.",
      });
      const target = decodeURIComponent(returnToRef.current);
      window.location.href = target;
    },
    onError: (error: any) => {
      toast({
        title: "Google kaydı başarısız",
        description: error.message || "Lütfen tekrar deneyin",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegisterInput) => {
    registerMutation.mutate(data);
  };

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",
          callback: (response: any) => {
            if (response.credential) {
              googleMutation.mutate(response.credential);
            }
          },
        });
        const buttonDiv = document.getElementById("google-signup-button");
        if (buttonDiv) {
          window.google.accounts.id.renderButton(buttonDiv, {
            theme: "outline",
            size: "large",
            width: "100%",
            text: "signup_with",
            locale: "tr",
          });
        }
      }
    };
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-black/60" />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <Link href="/" className="flex items-center gap-2.5 cursor-pointer group">
            <div className="h-10 w-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20 transition-transform duration-200 group-hover:scale-105">
              <span className="text-white font-bold text-lg">TR</span>
            </div>
            <span className="font-semibold text-xl">Diyet & Fitness</span>
          </Link>
          
          <div className="max-w-md">
            <div className="flex items-center gap-2 mb-6">
              <Leaf className="w-5 h-5 text-white/80" />
              <span className="text-sm font-medium text-white/80">Yapay Zeka Destekli</span>
            </div>
            <h1 className="text-4xl font-bold mb-4 leading-tight">
              Sağlıklı yaşam yolculuğunuz burada başlıyor
            </h1>
            <p className="text-lg text-white/80 leading-relaxed mb-8">
              Kişiselleştirilmiş diyet planları, akıllı alışveriş listeleri ve ilerleme takibi ile hedeflerinize ulaşın.
            </p>
            <div className="flex items-center gap-2 text-white/70">
              <Shield className="w-4 h-4" />
              <span className="text-sm">Ücretsiz başlayın, istediğiniz zaman iptal edin</span>
            </div>
          </div>

          <p className="text-sm text-white/60">
            © 2024 TR Diyet & Fitness
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-background overflow-y-auto">
        <div className="w-full max-w-md py-6">
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2.5 cursor-pointer group">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105">
                <span className="text-primary-foreground font-bold text-lg">TR</span>
              </div>
              <span className="font-semibold text-xl">Diyet & Fitness</span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2" data-testid="text-register-title">
              Hesap oluşturun
            </h2>
            <p className="text-muted-foreground">
              Sağlıklı yaşam yolculuğunuza bugün başlayın
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Ad</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Adınız"
                            className="pl-10 h-11"
                            data-testid="input-firstname"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Soyad</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Soyadınız"
                          className="h-11"
                          data-testid="input-lastname"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">E-posta</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="email"
                          placeholder="ornek@email.com"
                          className="pl-10 h-11"
                          data-testid="input-email"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Şifre</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="pl-10 pr-10 h-11"
                          data-testid="input-password"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {password && (
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className={`flex items-center gap-1.5 p-2 rounded-lg ${passwordChecks.minLength ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {passwordChecks.minLength ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    <span>8+ karakter</span>
                  </div>
                  <div className={`flex items-center gap-1.5 p-2 rounded-lg ${passwordChecks.hasUppercase ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {passwordChecks.hasUppercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    <span>Büyük harf</span>
                  </div>
                  <div className={`flex items-center gap-1.5 p-2 rounded-lg ${passwordChecks.hasNumber ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {passwordChecks.hasNumber ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    <span>Rakam</span>
                  </div>
                </div>
              )}

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Şifre Tekrarı</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="pl-10 pr-10 h-11"
                          data-testid="input-confirm-password"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full h-11 font-semibold mt-2"
                disabled={registerMutation.isPending}
                data-testid="button-register"
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Kayıt yapılıyor...
                  </>
                ) : (
                  "Ücretsiz Kayıt Ol"
                )}
              </Button>
            </form>
          </Form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted-foreground font-medium">veya</span>
            </div>
          </div>

          <div id="google-signup-button" className="flex justify-center" data-testid="button-google-signup"></div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Zaten hesabınız var mı?{" "}
            <Link 
              href={returnToRef.current !== "/dashboard" ? `/login?returnTo=${encodeURIComponent(returnToRef.current)}` : "/login"}
              className="text-primary hover:text-primary/90 font-semibold transition-colors" 
              data-testid="link-login"
            >
              Giriş yapın
            </Link>
          </p>

          <p className="text-center text-xs text-muted-foreground mt-4 leading-relaxed">
            Kayıt olarak{" "}
            <Link href="/kullanim-sartlari" className="text-primary hover:text-primary/90 transition-colors">
              Kullanım Şartları
            </Link>{" "}
            ve{" "}
            <Link href="/gizlilik-politikasi" className="text-primary hover:text-primary/90 transition-colors">
              Gizlilik Politikası
            </Link>
            'nı kabul etmiş olursunuz.
          </p>
        </div>
      </div>
    </div>
  );
}
