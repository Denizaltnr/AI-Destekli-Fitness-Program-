import puppeteer, { Browser, Page } from 'puppeteer-core';
import * as cheerio from 'cheerio';
import { promises as fs } from 'fs';
import path from 'path';

export interface ScrapedProduct {
  id: string;
  market: 'A101' | 'Migros' | 'ŞOK' | 'CarrefourSA' | 'BİM';
  name: string;
  price: number;
  category: string;
  image: string;
  url: string;
  unit: string;
  scrapedAt: string;
}

export interface ScrapeResult {
  success: boolean;
  market: string;
  productCount: number;
  error?: string;
  products: ScrapedProduct[];
}

export interface ScrapeProgress {
  market: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  productCount: number;
  message: string;
}

const PRODUCTS_FILE = path.join(process.cwd(), 'data', 'scraped_products.json');

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const randomDelay = (min: number, max: number) => delay(Math.random() * (max - min) + min);

function getChromiumPath(): string {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const knownPaths = [
    '/nix/store/zi4f80l169xlmivz8vja8wlphq74qqk0-chromium-130.0.6723.91/bin/chromium-browser',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
  ];
  return knownPaths[0];
}

async function getBrowser(): Promise<Browser> {
  try {
    const browser = await puppeteer.launch({
      executablePath: getChromiumPath(),
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920x1080',
        '--disable-blink-features=AutomationControlled',
      ],
    });
    return browser;
  } catch (error) {
    console.error('Failed to launch browser:', error);
    throw new Error('Browser başlatılamadı');
  }
}

async function setupPage(browser: Browser): Promise<Page> {
  const page = await browser.newPage();
  
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );
  
  await page.setViewport({ width: 1920, height: 1080 });
  
  await page.setExtraHTTPHeaders({
    'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  });
  
  return page;
}

function generateProductId(market: string, name: string): string {
  const cleanName = name.toLowerCase().replace(/[^a-z0-9]/gi, '');
  return `${market.toLowerCase()}-${cleanName}-${Date.now()}`;
}

function parsePrice(priceText: string): number {
  if (!priceText) return 0;
  const cleaned = priceText
    .replace(/[^\d,\.]/g, '')
    .replace(',', '.');
  return parseFloat(cleaned) || 0;
}

export async function scrapeA101(onProgress?: (progress: ScrapeProgress) => void): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let browser: Browser | null = null;
  
  const updateProgress = (status: ScrapeProgress['status'], message: string) => {
    if (onProgress) {
      onProgress({ market: 'A101', status, productCount: products.length, message });
    }
  };
  
  try {
    updateProgress('running', 'Browser başlatılıyor...');
    browser = await getBrowser();
    const page = await setupPage(browser);
    
    const categories = [
      { name: 'Süt Ürünleri', url: 'https://www.a101.com.tr/kappilarinda/market/sut-urunleri/' },
      { name: 'Et & Tavuk', url: 'https://www.a101.com.tr/kappilarinda/market/et-tavuk-balik/' },
      { name: 'Meyve & Sebze', url: 'https://www.a101.com.tr/kappilarinda/market/meyve-sebze/' },
      { name: 'Temel Gıda', url: 'https://www.a101.com.tr/kappilarinda/market/temel-gida/' },
      { name: 'Kahvaltılık', url: 'https://www.a101.com.tr/kappilarinda/market/kahvaltilik/' },
      { name: 'Atıştırmalık', url: 'https://www.a101.com.tr/kappilarinda/market/atistirmalik/' },
      { name: 'İçecek', url: 'https://www.a101.com.tr/kappilarinda/market/icecek/' },
    ];
    
    for (const category of categories) {
      try {
        updateProgress('running', `A101 - ${category.name} taranıyor...`);
        await page.goto(category.url, { waitUntil: 'networkidle2', timeout: 30000 });
        await randomDelay(2000, 4000);
        
        let hasMoreProducts = true;
        let scrollAttempts = 0;
        const maxScrollAttempts = 10;
        
        while (hasMoreProducts && scrollAttempts < maxScrollAttempts) {
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
          await randomDelay(1500, 2500);
          scrollAttempts++;
          
          const loadMoreButton = await page.$('.load-more-button, .show-more');
          if (loadMoreButton) {
            await loadMoreButton.click();
            await randomDelay(2000, 3000);
          } else {
            hasMoreProducts = false;
          }
        }
        
        const content = await page.content();
        const $ = cheerio.load(content);
        
        $('.product-card, .product-item, [data-product-id]').each((_, element) => {
          try {
            const $el = $(element);
            const name = $el.find('.product-name, .name, h3, h4').first().text().trim();
            const priceText = $el.find('.price, .product-price, .current-price').first().text();
            const price = parsePrice(priceText);
            const image = $el.find('img').first().attr('src') || $el.find('img').first().attr('data-src') || '';
            const productUrl = $el.find('a').first().attr('href') || '';
            
            if (name && price > 0) {
              products.push({
                id: generateProductId('A101', name),
                market: 'A101',
                name,
                price,
                category: category.name,
                image: image.startsWith('http') ? image : `https://www.a101.com.tr${image}`,
                url: productUrl.startsWith('http') ? productUrl : `https://www.a101.com.tr${productUrl}`,
                unit: 'adet',
                scrapedAt: new Date().toISOString(),
              });
            }
          } catch (e) {
          }
        });
        
        await randomDelay(3000, 5000);
      } catch (error) {
        console.error(`A101 ${category.name} kategorisi taranamadı:`, error);
      }
    }
    
    updateProgress('completed', `A101 tamamlandı - ${products.length} ürün bulundu`);
    return { success: true, market: 'A101', productCount: products.length, products };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
    updateProgress('error', `A101 hatası: ${errorMessage}`);
    return { success: false, market: 'A101', productCount: 0, error: errorMessage, products: [] };
  } finally {
    if (browser) await browser.close();
  }
}

export async function scrapeMigros(onProgress?: (progress: ScrapeProgress) => void): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let browser: Browser | null = null;
  
  const updateProgress = (status: ScrapeProgress['status'], message: string) => {
    if (onProgress) {
      onProgress({ market: 'Migros', status, productCount: products.length, message });
    }
  };
  
  try {
    updateProgress('running', 'Browser başlatılıyor...');
    browser = await getBrowser();
    const page = await setupPage(browser);
    
    const categories = [
      { name: 'Süt Ürünleri', url: 'https://www.migros.com.tr/sut-ve-sut-urunleri-c-3' },
      { name: 'Et & Tavuk', url: 'https://www.migros.com.tr/et-balik-tavuk-c-2' },
      { name: 'Meyve & Sebze', url: 'https://www.migros.com.tr/meyve-sebze-c-4' },
      { name: 'Temel Gıda', url: 'https://www.migros.com.tr/temel-gida-c-5' },
      { name: 'Kahvaltılık', url: 'https://www.migros.com.tr/kahvaltilik-c-6' },
      { name: 'Atıştırmalık', url: 'https://www.migros.com.tr/atistirmalik-c-7' },
      { name: 'İçecek', url: 'https://www.migros.com.tr/icecek-c-8' },
    ];
    
    for (const category of categories) {
      try {
        updateProgress('running', `Migros - ${category.name} taranıyor...`);
        await page.goto(category.url, { waitUntil: 'networkidle2', timeout: 30000 });
        await randomDelay(2000, 4000);
        
        for (let i = 0; i < 5; i++) {
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
          await randomDelay(1500, 2500);
        }
        
        const content = await page.content();
        const $ = cheerio.load(content);
        
        $('[data-monitor-sku], .product-card, .mdc-card').each((_, element) => {
          try {
            const $el = $(element);
            const name = $el.find('.product-name, .mdc-typography--body1, h3').first().text().trim();
            const priceText = $el.find('.price, .money-amount, .product-price').first().text();
            const price = parsePrice(priceText);
            const image = $el.find('img').first().attr('src') || $el.find('img').first().attr('data-src') || '';
            const productUrl = $el.find('a').first().attr('href') || '';
            
            if (name && price > 0) {
              products.push({
                id: generateProductId('Migros', name),
                market: 'Migros',
                name,
                price,
                category: category.name,
                image: image.startsWith('http') ? image : `https://www.migros.com.tr${image}`,
                url: productUrl.startsWith('http') ? productUrl : `https://www.migros.com.tr${productUrl}`,
                unit: 'adet',
                scrapedAt: new Date().toISOString(),
              });
            }
          } catch (e) {
          }
        });
        
        await randomDelay(3000, 5000);
      } catch (error) {
        console.error(`Migros ${category.name} kategorisi taranamadı:`, error);
      }
    }
    
    updateProgress('completed', `Migros tamamlandı - ${products.length} ürün bulundu`);
    return { success: true, market: 'Migros', productCount: products.length, products };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
    updateProgress('error', `Migros hatası: ${errorMessage}`);
    return { success: false, market: 'Migros', productCount: 0, error: errorMessage, products: [] };
  } finally {
    if (browser) await browser.close();
  }
}

export async function scrapeSok(onProgress?: (progress: ScrapeProgress) => void): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let browser: Browser | null = null;
  
  const updateProgress = (status: ScrapeProgress['status'], message: string) => {
    if (onProgress) {
      onProgress({ market: 'ŞOK', status, productCount: products.length, message });
    }
  };
  
  try {
    updateProgress('running', 'Browser başlatılıyor...');
    browser = await getBrowser();
    const page = await setupPage(browser);
    
    const categories = [
      { name: 'Süt Ürünleri', url: 'https://www.sokmarket.com.tr/sut-ve-sut-urunleri-c-02' },
      { name: 'Et & Tavuk', url: 'https://www.sokmarket.com.tr/et-tavuk-balik-sarkuteri-c-01' },
      { name: 'Meyve & Sebze', url: 'https://www.sokmarket.com.tr/meyve-sebze-c-04' },
      { name: 'Temel Gıda', url: 'https://www.sokmarket.com.tr/temel-gida-c-03' },
      { name: 'Atıştırmalık', url: 'https://www.sokmarket.com.tr/atistirmalik-c-06' },
      { name: 'İçecek', url: 'https://www.sokmarket.com.tr/icecekler-c-07' },
    ];
    
    for (const category of categories) {
      try {
        updateProgress('running', `ŞOK - ${category.name} taranıyor...`);
        await page.goto(category.url, { waitUntil: 'networkidle2', timeout: 30000 });
        await randomDelay(2000, 4000);
        
        for (let i = 0; i < 5; i++) {
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
          await randomDelay(1500, 2500);
        }
        
        const content = await page.content();
        const $ = cheerio.load(content);
        
        $('.product-item, .product-card, [data-product]').each((_, element) => {
          try {
            const $el = $(element);
            const name = $el.find('.product-name, .name, h3, h4').first().text().trim();
            const priceText = $el.find('.price, .product-price').first().text();
            const price = parsePrice(priceText);
            const image = $el.find('img').first().attr('src') || $el.find('img').first().attr('data-src') || '';
            const productUrl = $el.find('a').first().attr('href') || '';
            
            if (name && price > 0) {
              products.push({
                id: generateProductId('SOK', name),
                market: 'ŞOK',
                name,
                price,
                category: category.name,
                image: image.startsWith('http') ? image : `https://www.sokmarket.com.tr${image}`,
                url: productUrl.startsWith('http') ? productUrl : `https://www.sokmarket.com.tr${productUrl}`,
                unit: 'adet',
                scrapedAt: new Date().toISOString(),
              });
            }
          } catch (e) {
          }
        });
        
        await randomDelay(3000, 5000);
      } catch (error) {
        console.error(`ŞOK ${category.name} kategorisi taranamadı:`, error);
      }
    }
    
    updateProgress('completed', `ŞOK tamamlandı - ${products.length} ürün bulundu`);
    return { success: true, market: 'ŞOK', productCount: products.length, products };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
    updateProgress('error', `ŞOK hatası: ${errorMessage}`);
    return { success: false, market: 'ŞOK', productCount: 0, error: errorMessage, products: [] };
  } finally {
    if (browser) await browser.close();
  }
}

export async function scrapeCarrefourSA(onProgress?: (progress: ScrapeProgress) => void): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let browser: Browser | null = null;
  
  const updateProgress = (status: ScrapeProgress['status'], message: string) => {
    if (onProgress) {
      onProgress({ market: 'CarrefourSA', status, productCount: products.length, message });
    }
  };
  
  try {
    updateProgress('running', 'Browser başlatılıyor...');
    browser = await getBrowser();
    const page = await setupPage(browser);
    
    const categories = [
      { name: 'Süt Ürünleri', url: 'https://www.carrefoursa.com/sut-sut-urunleri-ve-yumurta/c/1010' },
      { name: 'Et & Tavuk', url: 'https://www.carrefoursa.com/et-tavuk-ve-balik/c/1020' },
      { name: 'Meyve & Sebze', url: 'https://www.carrefoursa.com/meyve-ve-sebze/c/1000' },
      { name: 'Temel Gıda', url: 'https://www.carrefoursa.com/temel-gida/c/1040' },
      { name: 'Kahvaltılık', url: 'https://www.carrefoursa.com/kahvaltilik/c/1030' },
      { name: 'Atıştırmalık', url: 'https://www.carrefoursa.com/atistirmalik/c/1060' },
      { name: 'İçecek', url: 'https://www.carrefoursa.com/icecekler/c/1080' },
    ];
    
    for (const category of categories) {
      try {
        updateProgress('running', `CarrefourSA - ${category.name} taranıyor...`);
        await page.goto(category.url, { waitUntil: 'networkidle2', timeout: 30000 });
        await randomDelay(2000, 4000);
        
        for (let i = 0; i < 5; i++) {
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
          await randomDelay(1500, 2500);
        }
        
        const content = await page.content();
        const $ = cheerio.load(content);
        
        $('.product-card, .product-item, [data-product-code]').each((_, element) => {
          try {
            const $el = $(element);
            const name = $el.find('.product-name, .name, h3, h4, .item-name').first().text().trim();
            const priceText = $el.find('.price, .product-price, .item-price').first().text();
            const price = parsePrice(priceText);
            const image = $el.find('img').first().attr('src') || $el.find('img').first().attr('data-src') || '';
            const productUrl = $el.find('a').first().attr('href') || '';
            
            if (name && price > 0) {
              products.push({
                id: generateProductId('CarrefourSA', name),
                market: 'CarrefourSA',
                name,
                price,
                category: category.name,
                image: image.startsWith('http') ? image : `https://www.carrefoursa.com${image}`,
                url: productUrl.startsWith('http') ? productUrl : `https://www.carrefoursa.com${productUrl}`,
                unit: 'adet',
                scrapedAt: new Date().toISOString(),
              });
            }
          } catch (e) {
          }
        });
        
        await randomDelay(3000, 5000);
      } catch (error) {
        console.error(`CarrefourSA ${category.name} kategorisi taranamadı:`, error);
      }
    }
    
    updateProgress('completed', `CarrefourSA tamamlandı - ${products.length} ürün bulundu`);
    return { success: true, market: 'CarrefourSA', productCount: products.length, products };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
    updateProgress('error', `CarrefourSA hatası: ${errorMessage}`);
    return { success: false, market: 'CarrefourSA', productCount: 0, error: errorMessage, products: [] };
  } finally {
    if (browser) await browser.close();
  }
}

export async function scrapeAllMarkets(onProgress?: (progress: ScrapeProgress) => void): Promise<{
  success: boolean;
  results: ScrapeResult[];
  totalProducts: number;
}> {
  const results: ScrapeResult[] = [];
  
  console.log('Tüm marketler taranıyor...');
  
  const a101Result = await scrapeA101(onProgress);
  results.push(a101Result);
  
  const migrosResult = await scrapeMigros(onProgress);
  results.push(migrosResult);
  
  const sokResult = await scrapeSok(onProgress);
  results.push(sokResult);
  
  const carrefourResult = await scrapeCarrefourSA(onProgress);
  results.push(carrefourResult);
  
  const allProducts = results.flatMap(r => r.products);
  const totalProducts = allProducts.length;
  
  try {
    const dataDir = path.dirname(PRODUCTS_FILE);
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(PRODUCTS_FILE, JSON.stringify({
      lastUpdated: new Date().toISOString(),
      totalProducts,
      products: allProducts,
    }, null, 2));
    console.log(`${totalProducts} ürün ${PRODUCTS_FILE} dosyasına kaydedildi`);
  } catch (error) {
    console.error('Ürünler kaydedilemedi:', error);
  }
  
  return {
    success: results.some(r => r.success),
    results,
    totalProducts,
  };
}

export async function getScrapedProducts(): Promise<ScrapedProduct[]> {
  try {
    const data = await fs.readFile(PRODUCTS_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    return parsed.products || [];
  } catch (error) {
    return [];
  }
}

export async function getScrapedProductsInfo(): Promise<{
  lastUpdated: string | null;
  totalProducts: number;
  byMarket: Record<string, number>;
  byCategory: Record<string, number>;
}> {
  try {
    const data = await fs.readFile(PRODUCTS_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    const products: ScrapedProduct[] = parsed.products || [];
    
    const byMarket: Record<string, number> = {};
    const byCategory: Record<string, number> = {};
    
    products.forEach(p => {
      byMarket[p.market] = (byMarket[p.market] || 0) + 1;
      byCategory[p.category] = (byCategory[p.category] || 0) + 1;
    });
    
    return {
      lastUpdated: parsed.lastUpdated || null,
      totalProducts: products.length,
      byMarket,
      byCategory,
    };
  } catch (error) {
    return {
      lastUpdated: null,
      totalProducts: 0,
      byMarket: {},
      byCategory: {},
    };
  }
}

export function findCheapestProduct(productName: string, products: ScrapedProduct[]): {
  cheapest: ScrapedProduct | null;
  allPrices: { market: string; price: number; product: ScrapedProduct }[];
} {
  const normalizedSearch = productName.toLowerCase().trim();
  
  const matchingProducts = products.filter(p => 
    p.name.toLowerCase().includes(normalizedSearch) ||
    normalizedSearch.includes(p.name.toLowerCase())
  );
  
  if (matchingProducts.length === 0) {
    return { cheapest: null, allPrices: [] };
  }
  
  const allPrices = matchingProducts
    .map(p => ({ market: p.market, price: p.price, product: p }))
    .sort((a, b) => a.price - b.price);
  
  return {
    cheapest: allPrices[0]?.product || null,
    allPrices,
  };
}
