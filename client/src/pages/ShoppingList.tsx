import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format, startOfWeek, addDays } from "date-fns";
import { tr } from "date-fns/locale";
import { Loader2, ShoppingCart, Store, Download, FileSpreadsheet, TrendingDown, ArrowRight, AlertCircle } from "lucide-react";
import { useState, useMemo } from "react";
import { Link } from "wouter";
import type { ShoppingList as ShoppingListType, ShoppingIngredient } from "@shared/schema";

const marketNames: Record<string, string> = {
  migros: "Migros",
  bim: "BİM",
  a101: "A101",
  sok: "ŞOK",
  şok: "ŞOK",
  carrefoursa: "CarrefourSA",
  carrefour: "CarrefourSA",
};

const marketColors: Record<string, string> = {
  bim: "bg-red-500",
  a101: "bg-blue-600",
  migros: "bg-orange-500",
  sok: "bg-yellow-500",
  şok: "bg-yellow-500",
  carrefoursa: "bg-blue-800",
  carrefour: "bg-blue-800",
};

export default function ShoppingList() {
  const today = new Date();
  const weekStart = format(startOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd");
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [selectedMarket, setSelectedMarket] = useState<string>("comparison");

  const { data: shoppingList, isLoading } = useQuery<ShoppingListType>({
    queryKey: ["/api/shopping-list", weekStart],
    queryFn: () => fetch(`/api/shopping-list?weekStart=${weekStart}`).then(res => res.json()),
  });

  const toggleItem = (itemName: string) => {
    setCheckedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemName)) {
        newSet.delete(itemName);
      } else {
        newSet.add(itemName);
      }
      return newSet;
    });
  };

  const items = (shoppingList?.items as ShoppingIngredient[] | null) || [];

  const marketTotals = useMemo(() => {
    const totals = {
      bim: 0,
      a101: 0,
      migros: 0,
      sok: 0,
      carrefoursa: 0,
    };
    
    items.forEach(item => {
      if (item.bimPrice) totals.bim += item.bimPrice;
      if (item.a101Price) totals.a101 += item.a101Price;
      if (item.migrosPrice) totals.migros += item.migrosPrice;
      if (item.sokPrice) totals.sok += item.sokPrice;
      if (item.carrefoursaPrice) totals.carrefoursa += item.carrefoursaPrice;
    });
    
    return totals;
  }, [items]);

  const cheapestMarket = useMemo(() => {
    const validTotals = Object.entries(marketTotals)
      .filter(([_, total]) => total > 0)
      .sort(([, a], [, b]) => a - b);
    
    return validTotals.length > 0 ? validTotals[0][0] : "bim";
  }, [marketTotals]);

  const itemsWithoutPrices = useMemo(() => {
    return items.filter(item => 
      item.priceAvailable === false || 
      (!item.bimPrice && !item.a101Price && !item.migrosPrice && !item.sokPrice && !item.carrefoursaPrice)
    );
  }, [items]);

  const formatPrice = (price: number | undefined) => {
    if (!price) return "-";
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(price);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const handleExportExcel = () => {
    if (!items.length) return;

    const csvRows = [
      ["Ürün", "Miktar", "Birim", "Fiyat Mevcut", "BİM", "A101", "Migros", "ŞOK", "CarrefourSA"].join(","),
      ...items.map(item => {
        const hasPrices = item.bimPrice || item.a101Price || item.migrosPrice || item.sokPrice || item.carrefoursaPrice;
        return [
          item.name,
          item.quantity,
          item.unit,
          hasPrices ? "Evet" : "Hayır",
          item.bimPrice || "-",
          item.a101Price || "-",
          item.migrosPrice || "-",
          item.sokPrice || "-",
          item.carrefoursaPrice || "-"
        ].join(",");
      }),
      ["", "", "", "TOPLAM", marketTotals.bim, marketTotals.a101, marketTotals.migros, marketTotals.sok, marketTotals.carrefoursa].join(",")
    ];
    
    if (itemsWithoutPrices.length > 0) {
      csvRows.push("");
      csvRows.push(`NOT: ${itemsWithoutPrices.length} ürün için market fiyatı bulunamadı. Bu ürünler toplam tutara dahil değildir.`);
    }
    
    const csvContent = csvRows.join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `alisveris-listesi-${weekStart}.csv`;
    link.click();
  };

  const getCheapestPrice = (item: ShoppingIngredient) => {
    const prices = [
      { market: "bim", price: item.bimPrice },
      { market: "a101", price: item.a101Price },
      { market: "migros", price: item.migrosPrice },
      { market: "sok", price: item.sokPrice },
      { market: "carrefoursa", price: item.carrefoursaPrice },
    ].filter(p => p.price && p.price > 0);
    
    if (prices.length === 0) return null;
    return prices.sort((a, b) => (a.price || 0) - (b.price || 0))[0];
  };

  const getMarketPrice = (item: ShoppingIngredient, market: string) => {
    switch (market) {
      case "bim": return item.bimPrice;
      case "a101": return item.a101Price;
      case "migros": return item.migrosPrice;
      case "sok":
      case "şok": return item.sokPrice;
      case "carrefoursa": return item.carrefoursaPrice;
      default: return item.estimatedPriceTry;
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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Alışveriş Listesi</h1>
          <p className="text-muted-foreground">
            {format(startOfWeek(today, { weekStartsOn: 1 }), "d MMMM", { locale: tr })} - {" "}
            {format(addDays(startOfWeek(today, { weekStartsOn: 1 }), 6), "d MMMM yyyy", { locale: tr })}
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportPDF} data-testid="button-export-pdf">
            <Download className="mr-2 h-4 w-4" />
            PDF
          </Button>
          <Button variant="outline" onClick={handleExportExcel} data-testid="button-export-excel">
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Excel
          </Button>
        </div>
      </div>

      {!shoppingList || items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Alışveriş Listesi Yok</h3>
            <p className="text-muted-foreground text-center mb-4">
              Önce bir haftalık öğün planı oluşturun, ardından alışveriş listesi otomatik olarak hazırlanacak.
            </p>
            <Button asChild>
              <Link href="/plan" data-testid="link-go-to-plan">Öğün Planına Git</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-5">
            {Object.entries(marketTotals).filter(([_, total]) => total > 0).map(([market, total]) => (
              <Card 
                key={market} 
                className={`${market === cheapestMarket ? 'ring-2 ring-green-500 bg-green-50 dark:bg-green-950' : ''}`}
              >
                <CardContent className="py-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 rounded-full ${marketColors[market]}`} />
                    <span className="font-medium text-sm">{marketNames[market]}</span>
                    {market === cheapestMarket && (
                      <Badge variant="default" className="ml-auto bg-green-500 text-xs">
                        <TrendingDown className="w-3 h-3 mr-1" />
                        En Ucuz
                      </Badge>
                    )}
                  </div>
                  <p className={`text-xl font-bold ${market === cheapestMarket ? 'text-green-600' : ''}`}>
                    {formatPrice(total)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {itemsWithoutPrices.length > 0 && (
            <Alert variant="default" className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                <div className="flex flex-col md:flex-row md:items-center gap-2">
                  <span>
                    {itemsWithoutPrices.length} ürün için market fiyatı bulunamadı: {itemsWithoutPrices.map(i => i.name).join(", ")}. 
                    Bu ürünler toplam tutara dahil değildir.
                  </span>
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="text-amber-700 dark:text-amber-300 p-0 h-auto"
                    asChild
                  >
                    <Link href="/market-products" data-testid="link-market-products">
                      Güncel fiyatları kontrol et <ArrowRight className="w-3 h-3 ml-1" />
                    </Link>
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Store className="h-5 w-5" />
                    Ürün Listesi
                  </CardTitle>
                  <CardDescription>
                    {items.length} ürün - Market bazlı fiyat karşılaştırması
                  </CardDescription>
                </div>
                <Select value={selectedMarket} onValueChange={setSelectedMarket}>
                  <SelectTrigger className="w-[200px]" data-testid="select-market">
                    <SelectValue placeholder="Market seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="comparison">Tüm Marketler</SelectItem>
                    <SelectItem value="bim">BİM</SelectItem>
                    <SelectItem value="a101">A101</SelectItem>
                    <SelectItem value="migros">Migros</SelectItem>
                    <SelectItem value="sok">ŞOK</SelectItem>
                    <SelectItem value="carrefoursa">CarrefourSA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {selectedMarket === "comparison" ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-2"></th>
                        <th className="text-left py-3 px-2">Ürün</th>
                        <th className="text-left py-3 px-2">Miktar</th>
                        <th className="text-center py-3 px-2">
                          <div className="flex items-center justify-center gap-1">
                            <div className={`w-2 h-2 rounded-full ${marketColors.bim}`} />
                            BİM
                          </div>
                        </th>
                        <th className="text-center py-3 px-2">
                          <div className="flex items-center justify-center gap-1">
                            <div className={`w-2 h-2 rounded-full ${marketColors.a101}`} />
                            A101
                          </div>
                        </th>
                        <th className="text-center py-3 px-2">
                          <div className="flex items-center justify-center gap-1">
                            <div className={`w-2 h-2 rounded-full ${marketColors.migros}`} />
                            Migros
                          </div>
                        </th>
                        <th className="text-center py-3 px-2">
                          <div className="flex items-center justify-center gap-1">
                            <div className={`w-2 h-2 rounded-full ${marketColors.sok}`} />
                            ŞOK
                          </div>
                        </th>
                        <th className="text-center py-3 px-2">
                          <div className="flex items-center justify-center gap-1">
                            <div className={`w-2 h-2 rounded-full ${marketColors.carrefoursa}`} />
                            Carrefour
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, idx) => {
                        const cheapest = getCheapestPrice(item);
                        return (
                          <tr 
                            key={idx} 
                            className={`border-b last:border-0 ${checkedItems.has(item.name) ? 'bg-muted line-through opacity-60' : ''}`}
                            data-testid={`row-item-${idx}`}
                          >
                            <td className="py-3 px-2">
                              <Checkbox
                                checked={checkedItems.has(item.name)}
                                onCheckedChange={() => toggleItem(item.name)}
                              />
                            </td>
                            <td className="py-3 px-2 font-medium">{item.name}</td>
                            <td className="py-3 px-2 text-muted-foreground">
                              {item.quantity} {item.unit}
                            </td>
                            <td className={`py-3 px-2 text-center ${cheapest?.market === 'bim' ? 'bg-green-100 dark:bg-green-900 font-bold text-green-700 dark:text-green-300' : ''}`}>
                              {formatPrice(item.bimPrice)}
                            </td>
                            <td className={`py-3 px-2 text-center ${cheapest?.market === 'a101' ? 'bg-green-100 dark:bg-green-900 font-bold text-green-700 dark:text-green-300' : ''}`}>
                              {formatPrice(item.a101Price)}
                            </td>
                            <td className={`py-3 px-2 text-center ${cheapest?.market === 'migros' ? 'bg-green-100 dark:bg-green-900 font-bold text-green-700 dark:text-green-300' : ''}`}>
                              {formatPrice(item.migrosPrice)}
                            </td>
                            <td className={`py-3 px-2 text-center ${cheapest?.market === 'sok' ? 'bg-green-100 dark:bg-green-900 font-bold text-green-700 dark:text-green-300' : ''}`}>
                              {formatPrice(item.sokPrice)}
                            </td>
                            <td className={`py-3 px-2 text-center ${cheapest?.market === 'carrefoursa' ? 'bg-green-100 dark:bg-green-900 font-bold text-green-700 dark:text-green-300' : ''}`}>
                              {formatPrice(item.carrefoursaPrice)}
                            </td>
                          </tr>
                        );
                      })}
                      <tr className="bg-muted font-bold">
                        <td></td>
                        <td className="py-3 px-2">TOPLAM</td>
                        <td></td>
                        <td className={`py-3 px-2 text-center ${cheapestMarket === 'bim' ? 'text-green-600' : ''}`}>
                          {formatPrice(marketTotals.bim)}
                        </td>
                        <td className={`py-3 px-2 text-center ${cheapestMarket === 'a101' ? 'text-green-600' : ''}`}>
                          {formatPrice(marketTotals.a101)}
                        </td>
                        <td className={`py-3 px-2 text-center ${cheapestMarket === 'migros' ? 'text-green-600' : ''}`}>
                          {formatPrice(marketTotals.migros)}
                        </td>
                        <td className={`py-3 px-2 text-center ${cheapestMarket === 'sok' ? 'text-green-600' : ''}`}>
                          {formatPrice(marketTotals.sok)}
                        </td>
                        <td className={`py-3 px-2 text-center ${cheapestMarket === 'carrefoursa' ? 'text-green-600' : ''}`}>
                          {formatPrice(marketTotals.carrefoursa)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div 
                      key={idx}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        checkedItems.has(item.name) ? "bg-muted line-through opacity-60" : ""
                      }`}
                      data-testid={`item-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={checkedItems.has(item.name)}
                          onCheckedChange={() => toggleItem(item.name)}
                        />
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.quantity} {item.unit}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">
                        {formatPrice(getMarketPrice(item, selectedMarket))}
                      </Badge>
                    </div>
                  ))}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted font-bold">
                    <span>TOPLAM</span>
                    <span className="text-lg">
                      {formatPrice(marketTotals[selectedMarket as keyof typeof marketTotals] || 0)}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {cheapestMarket && marketTotals[cheapestMarket as keyof typeof marketTotals] > 0 && (
            <Card className="bg-green-50 dark:bg-green-950 border-green-200">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <TrendingDown className="h-6 w-6 text-green-600" />
                  <div>
                    <p className="font-medium text-green-800 dark:text-green-200">
                      En uygun fiyat: <strong>{marketNames[cheapestMarket]}</strong>
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Toplam: {formatPrice(marketTotals[cheapestMarket as keyof typeof marketTotals])}
                      {Object.entries(marketTotals).filter(([m, t]) => t > 0 && m !== cheapestMarket).length > 0 && (
                        <span className="ml-2">
                          (Diğer marketlerden{" "}
                          {formatPrice(
                            Math.max(...Object.values(marketTotals).filter(t => t > 0)) - 
                            marketTotals[cheapestMarket as keyof typeof marketTotals]
                          )}{" "}
                          tasarruf)
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="text-center text-sm text-muted-foreground">
            <p>* Fiyatlar Kasım 2024 tarihlidir ve güncel market fiyatlarına göre değişiklik gösterebilir.</p>
            <p>Yeşil ile işaretlenen hücreler o ürün için en ucuz marketi gösterir.</p>
          </div>
        </>
      )}
    </div>
  );
}
