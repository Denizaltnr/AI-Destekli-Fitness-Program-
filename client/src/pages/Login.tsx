import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Lock, Eye, EyeOff, Leaf } from "lucide-react";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/hero_fitness_sunrise_scene.png";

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

export default function Login() {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  
  const returnToRef = useRef("/dashboard");

  const searchParams = new URLSearchParams(window.location.search);
  const urlReturnTo = searchParams.get("returnTo");
  if (urlReturnTo) {
    returnToRef.current = urlReturnTo;
  }

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginInput) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Hoş geldiniz!",
        description: "Giriş başarılı.",
      });
      const target = decodeURIComponent(returnToRef.current);
      window.location.href = target;
    },
    onError: (error: any) => {
      toast({
        title: "Giriş başarısız",
        description: error.message || "E-posta veya şifre hatalı",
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
        title: "Hoş geldiniz!",
        description: "Google ile giriş yapıldı.",
      });
      const target = decodeURIComponent(returnToRef.current);
      window.location.href = target;
    },
    onError: (error: any) => {
      toast({
        title: "Google girişi başarısız",
        description: error.message || "Lütfen tekrar deneyin",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoginInput) => {
    loginMutation.mutate(data);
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
        const buttonDiv = document.getElementById("google-signin-button");
        if (buttonDiv) {
          window.google.accounts.id.renderButton(buttonDiv, {
            theme: "outline",
            size: "large",
            width: "100%",
            text: "signin_with",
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
              Sağlıklı yaşam yolculuğunuza devam edin
            </h1>
            <p className="text-lg text-white/80 leading-relaxed">
              Kişiselleştirilmiş diyet planlarınız ve ilerleme takibiniz sizi bekliyor.
            </p>
          </div>

          <p className="text-sm text-white/60">
            © 2024 TR Diyet & Fitness
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2.5 cursor-pointer group">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105">
                <span className="text-primary-foreground font-bold text-lg">TR</span>
              </div>
              <span className="font-semibold text-xl">Diyet & Fitness</span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2" data-testid="text-login-title">
              Tekrar hoş geldiniz
            </h2>
            <p className="text-muted-foreground">
              Hesabınıza giriş yaparak devam edin
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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
              
              <Button
                type="submit"
                className="w-full h-11 font-semibold"
                disabled={loginMutation.isPending}
                data-testid="button-login"
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Giriş yapılıyor...
                  </>
                ) : (
                  "Giriş Yap"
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

          <div id="google-signin-button" className="flex justify-center" data-testid="button-google-login"></div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Hesabınız yok mu?{" "}
            <Link 
              href={returnToRef.current !== "/dashboard" ? `/register?returnTo=${encodeURIComponent(returnToRef.current)}` : "/register"}
              className="text-primary hover:text-primary/90 font-semibold transition-colors" 
              data-testid="link-register"
            >
              Ücretsiz kayıt olun
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
