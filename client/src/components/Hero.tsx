import { Button } from "@/components/ui/button";
import { ArrowRight, Leaf, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/hero_fitness_sunrise_scene.png";

export default function Hero() {
  return (
    <section className="relative min-h-[620px] md:min-h-[720px] flex items-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-5 md:px-8 relative z-10 w-full">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md text-white/90 px-3.5 py-1.5 rounded-full border border-white/15">
              <Leaf className="w-4 h-4" />
              <span className="text-sm font-medium">Yapay Zeka Destekli</span>
            </div>
          </div>

          <h1 
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5 leading-[1.1] tracking-tight"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.3)' }}
            data-testid="text-hero-title"
          >
            Sana Özel
            <br />
            <span className="text-white/90">Diyet & Fitness Planı</span>
          </h1>

          <p 
            className="text-lg md:text-xl text-white/80 mb-8 max-w-xl leading-relaxed"
            data-testid="text-hero-subtitle"
          >
            Hedeflerine, yaşam tarzına ve Türk mutfağına uygun kişiselleştirilmiş 
            beslenme planları. Sağlıklı yaşam artık çok kolay.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mb-10">
            <Link href="/register">
              <Button 
                size="lg" 
                className="text-base px-7 h-12 gap-2 shadow-lg font-semibold w-full sm:w-auto"
                data-testid="button-cta-primary"
              >
                Ücretsiz Başla
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/programlar">
              <Button
                size="lg"
                variant="outline"
                className="text-base px-7 h-12 backdrop-blur-md bg-white/10 text-white border-white/25 hover:bg-white/20 font-medium w-full sm:w-auto"
                data-testid="button-cta-secondary"
              >
                Programları İncele
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-white/70">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white/80" />
              </div>
              <span className="text-sm font-medium">12,500+ aktif kullanıcı</span>
            </div>
            <div className="hidden sm:block h-4 w-px bg-white/25" />
            <span className="text-sm">Türkiye'ye özel optimize edildi</span>
          </div>
        </div>
      </div>
    </section>
  );
}
