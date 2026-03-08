import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  Search, 
  RefreshCw, 
  ShoppingCart, 
  TrendingDown, 
  Package,
  Store,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Filter,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

interface ScrapedProduct {
  id: string;
  market: string;
  name: string;
  price: number;
  category: string;
  image: string;
  url: string;
  unit: string;
  scrapedAt: string;
}

interface ScrapeProgress {
  market: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  productCount: number;
  message: string;
}

interface ProductsInfo {
  lastUpdated: string | null;
  totalProducts: number;
  byMarket: Record<string, number>;
  byCategory: Record<string, number>;
  scrapeStatus: 'idle' | 'running' | 'completed' | 'error';
  scrapeProgress: ScrapeProgress[];
}

const marketColors: Record<string, string> = {
  'A101': 'bg-red-500',
  'Migros': 'bg-orange-500',
  'ŞOK': 'bg-yellow-500',
  'CarrefourSA': 'bg-blue-500',
  'BİM': 'bg-green-500',
};


export default function MarketProducts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMarket, setSelectedMarket] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: info, isLoading: infoLoading, refetch: refetchInfo } = useQuery<ProductsInfo>({
    queryKey: ['/api/scraped-products/info'],
    refetchInterval: (data) => {
      if (data?.state?.data?.scrapeStatus === 'running') {
        return 2000;
      }
      return false;
    },
  });

  const { data: products, isLoading: productsLoading } = useQuery<ScrapedProduct[]>({
    queryKey: ['/api/scraped-products'],
  });

  const { data: adminCheck } = useQuery<{ isAdmin: boolean }>({
    queryKey: ['/api/admin/check'],
  });

  const scrapeMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/scrape-all", {}),
    onSuccess: () => {
      refetchInfo();
    },
  });

  const categories = useMemo(() => {
    if (!info?.byCategory) return [];
    return Object.keys(info.byCategory).sort();
  }, [info]);

  const markets = useMemo(() => {
    if (!info?.byMarket) return [];
    return Object.keys(info.byMarket).sort();
  }, [info]);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    
    let filtered = products;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => p.name.toLowerCase().includes(query));
    }
    
    if (selectedMarket !== "all") {
      filtered = filtered.filter(p => p.market === selectedMarket);
    }
    
    if (selectedCategory !== "all") {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    return filtered.slice(0, 100);
  }, [products, searchQuery, selectedMarket, selectedCategory]);

  const groupedByName = useMemo(() => {
    if (!filteredProducts.length) return [];
    
    const grouped: Record<string, ScrapedProduct[]> = {};
    
    filteredProducts.forEach(product => {
      const key = product.name.toLowerCase().trim();
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(product);
    });
    
    return Object.entries(grouped)
      .map(([name, items]) => ({
        name: items[0].name,
        items: items.sort((a, b) => a.price - b.price),
        cheapest: items.reduce((min, p) => p.price < min.price ? p : min, items[0]),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  }, [filteredProducts]);

  const isAdmin = adminCheck?.isAdmin;
  const isScraping = info?.scrapeStatus === 'running';

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="page-market-products">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Market Ürünleri</h1>
          <p className="text-muted-foreground">
            Tüm marketlerdeki ürünleri karşılaştırın ve en ucuz fiyatı bulun
          </p>
        </div>
        
        {isAdmin && (
          <Button
            onClick={() => scrapeMutation.mutate()}
            disabled={isScraping || scrapeMutation.isPending}
            data-testid="button-scrape-all"
          >
            {isScraping ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Taranıyor...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Tüm Ürünleri Güncelle
              </>
            )}
          </Button>
        )}
      </div>

      {isScraping && info?.scrapeProgress && (
        <Card data-testid="card-scrape-progress">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Tarama Devam Ediyor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {info.scrapeProgress.map((progress) => (
              <div key={progress.market} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${marketColors[progress.market] || 'bg-muted-foreground'}`} />
                    <span>{progress.market}</span>
                  </span>
                  <span className="text-muted-foreground">
                    {progress.status === 'completed' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                    {progress.status === 'running' && <Loader2 className="w-4 h-4 animate-spin" />}
                    {progress.status === 'pending' && <Clock className="w-4 h-4 text-muted-foreground" />}
                    {progress.status === 'error' && <AlertCircle className="w-4 h-4 text-red-500" />}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{progress.message}</p>
                {progress.status === 'running' && (
                  <Progress value={50} className="h-1" />
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="card-total-products">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{info?.totalProducts || 0}</p>
                <p className="text-sm text-muted-foreground">Toplam Ürün</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-market-count">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Store className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{markets.length}</p>
                <p className="text-sm text-muted-foreground">Market</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-category-count">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Filter className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{categories.length}</p>
                <p className="text-sm text-muted-foreground">Kategori</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-last-updated">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-primary" />
              <div>
                <p className="text-sm font-medium">
                  {info?.lastUpdated 
                    ? formatDistanceToNow(new Date(info.lastUpdated), { locale: tr, addSuffix: true })
                    : 'Henüz güncellenmedi'
                  }
                </p>
                <p className="text-sm text-muted-foreground">Son Güncelleme</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {info?.byMarket && Object.keys(info.byMarket).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(info.byMarket).map(([market, count]) => (
            <Badge 
              key={market} 
              variant="secondary"
              className="text-sm py-1 px-3"
              data-testid={`badge-market-${market.toLowerCase()}`}
            >
              <div className={`w-2 h-2 rounded-full mr-1 ${marketColors[market] || 'bg-muted-foreground'}`} />
              {market}: {count} ürün
            </Badge>
          ))}
        </div>
      )}

      <Card data-testid="card-search-filters">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Ürün ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
            </div>
            
            <Select value={selectedMarket} onValueChange={setSelectedMarket}>
              <SelectTrigger className="w-full md:w-[180px]" data-testid="select-market">
                <SelectValue placeholder="Market Seç" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Marketler</SelectItem>
                {markets.map((market) => (
                  <SelectItem key={market} value={market}>
                    {market}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-[180px]" data-testid="select-category">
                <SelectValue placeholder="Kategori Seç" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {!info?.totalProducts && !infoLoading && !isScraping && (
        <Alert data-testid="alert-no-products">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Ürün Bulunamadı</AlertTitle>
          <AlertDescription>
            Henüz market ürünleri taranmamış. {isAdmin && 'Yukarıdaki "Tüm Ürünleri Güncelle" butonuna tıklayarak tarama başlatabilirsiniz.'}
          </AlertDescription>
        </Alert>
      )}

      {productsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-6 w-1/2 mb-4" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground">
            {filteredProducts.length} ürün gösteriliyor
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupedByName.slice(0, 50).map((group) => (
              <Card 
                key={group.name} 
                className="hover-elevate"
                data-testid={`card-product-${group.cheapest.id}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base line-clamp-2">{group.name}</CardTitle>
                      <CardDescription>{group.cheapest.category}</CardDescription>
                    </div>
                    {group.cheapest.image && (
                      <img 
                        src={group.cheapest.image} 
                        alt={group.name}
                        className="w-16 h-16 object-contain rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-green-500" />
                    <span className="text-lg font-bold text-green-600">
                      ₺{group.cheapest.price.toFixed(2)}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      <div className={`w-2 h-2 rounded-full ${marketColors[group.cheapest.market] || 'bg-muted-foreground'}`} />
                      {group.cheapest.market}
                    </Badge>
                  </div>
                  
                  {group.items.length > 1 && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Diğer Marketler:</p>
                      <div className="flex flex-wrap gap-1">
                        {group.items.slice(1).map((item) => (
                          <Badge 
                            key={item.id} 
                            variant="outline" 
                            className="text-xs"
                          >
                            <div className={`w-2 h-2 rounded-full ${marketColors[item.market] || 'bg-muted-foreground'}`} />
                            {item.market} ₺{item.price.toFixed(2)}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {group.cheapest.url && (
                    <a 
                      href={group.cheapest.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      data-testid={`link-product-${group.cheapest.id}`}
                    >
                      <ExternalLink className="w-3 h-3" />
                      Ürün Sayfasına Git
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          
          {groupedByName.length > 50 && (
            <p className="text-center text-muted-foreground">
              İlk 50 ürün gösteriliyor. Daha fazla ürün görmek için arama yapın.
            </p>
          )}
        </>
      ) : searchQuery || selectedMarket !== "all" || selectedCategory !== "all" ? (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Sonuç Bulunamadı</AlertTitle>
          <AlertDescription>
            Arama kriterlerinize uygun ürün bulunamadı. Lütfen farklı filtreler deneyin.
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
