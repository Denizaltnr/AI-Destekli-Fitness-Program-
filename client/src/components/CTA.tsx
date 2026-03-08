import { Button } from "@/components/ui/button";
import { ArrowRight, Shield } from "lucide-react";
import { Link } from "wouter";

export default function CTA() {
  return (
    <section id="pricing" className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/95 to-primary px-6 py-16 md:px-16 md:py-20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative max-w-2xl mx-auto text-center">
            <h2 
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-5 tracking-tight"
              data-testid="text-cta-title"
            >
              Sağlıklı Yaşama
              <br />
              Bugün Başlayın
            </h2>

            <p 
              className="text-lg md:text-xl text-white/85 mb-8 leading-relaxed"
              data-testid="text-cta-subtitle"
            >
              Kişiselleştirilmiş diyet planınızı dakikalar içinde oluşturun. 
              İlk 7 gün tamamen ücretsiz!
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
              <Link href="/register">
                <Button 
                  size="lg" 
                  variant="secondary"
                  className="text-base px-8 h-12 gap-2 font-semibold bg-white text-primary hover:bg-white/90 w-full sm:w-auto"
                  data-testid="button-cta-main"
                >
                  Ücretsiz Deneyin
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/subscription">
                <Button 
                  size="lg"
                  variant="outline"
                  className="text-base px-8 h-12 font-medium bg-transparent text-white border-white/30 hover:bg-white/10 w-full sm:w-auto"
                >
                  Planları İncele
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-2 text-white/70">
              <Shield className="w-4 h-4" />
              <p className="text-sm" data-testid="text-cta-note">
                Kredi kartı gerektirmez • İstediğiniz zaman iptal edin
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
