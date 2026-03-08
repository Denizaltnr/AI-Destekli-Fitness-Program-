import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import type { BlogPost } from "@shared/schema";

const samplePosts = [
  {
    id: "1",
    slug: "saglikli-beslenme-rehberi",
    title: "2024 Sağlıklı Beslenme Rehberi",
    excerpt: "Yeni yıla sağlıklı bir başlangıç yapmanız için ihtiyacınız olan tüm beslenme ipuçları bu yazıda.",
    category: "Beslenme",
    author: "Dr. Ayşe Kaya",
    publishedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    slug: "evde-egzersiz-programi",
    title: "Evde Yapabileceğiniz 20 Dakikalık Egzersiz Programı",
    excerpt: "Spor salonuna gitmeden, evde minimum ekipmanla yapabileceğiniz etkili antrenman programı.",
    category: "Fitness",
    author: "Mehmet Demir",
    publishedAt: new Date("2024-01-10"),
  },
  {
    id: "3",
    slug: "turk-mutfagi-diyet-tarifleri",
    title: "Sağlıklı Türk Mutfağı: 10 Diyet Dostu Tarif",
    excerpt: "Geleneksel Türk lezzetlerini kalorisi azaltılmış versiyonlarıyla keşfedin.",
    category: "Tarifler",
    author: "Zeynep Yılmaz",
    publishedAt: new Date("2024-01-05"),
  },
  {
    id: "4",
    slug: "kilo-verme-mitleri",
    title: "Kilo Verme Hakkında 7 Yaygın Mit",
    excerpt: "Diyet dünyasında dolaşan yanlış bilgileri ve gerçekleri öğrenin.",
    category: "Beslenme",
    author: "Dr. Ayşe Kaya",
    publishedAt: new Date("2023-12-28"),
  },
  {
    id: "5",
    slug: "protein-kaynaklari",
    title: "Kas Yapımı İçin En İyi Protein Kaynakları",
    excerpt: "Kaslarınızı beslemek için tüketmeniz gereken en etkili protein kaynakları listesi.",
    category: "Fitness",
    author: "Mehmet Demir",
    publishedAt: new Date("2023-12-20"),
  },
  {
    id: "6",
    slug: "metabolizma-hizlandirma",
    title: "Metabolizmanızı Hızlandırmanın 12 Yolu",
    excerpt: "Yağ yakımını artırmak ve enerjinizi yükseltmek için doğal yöntemler.",
    category: "Beslenme",
    author: "Dr. Ayşe Kaya",
    publishedAt: new Date("2023-12-15"),
  },
];

export default function Blog() {
  const { data: posts = [] } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
  });

  const displayPosts = posts.length > 0 ? posts : samplePosts;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-blog-title">
                Blog
              </h1>
              <p className="text-lg text-muted-foreground">
                Sağlıklı yaşam, beslenme ve fitness hakkında en güncel bilgiler
              </p>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayPosts.map((post: any, index) => (
                <Card key={post.id || index} className="overflow-hidden hover-elevate cursor-pointer" data-testid={`blog-post-${index}`}>
                  <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <span className="text-6xl font-bold text-primary/20">
                      {post.title.charAt(0)}
                    </span>
                  </div>
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary">{post.category}</Badge>
                    </div>
                    <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {post.author}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(post.publishedAt), "d MMM yyyy", { locale: tr })}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
