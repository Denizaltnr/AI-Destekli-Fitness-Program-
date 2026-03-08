import Stripe from 'stripe';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

if (!STRIPE_SECRET_KEY) {
  console.error('STRIPE_SECRET_KEY is not set');
  process.exit(1);
}

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: '2025-08-27.basil',
});

const products = [
  {
    name: 'TR Diyet Başlangıç',
    description: 'Sınırsız AI öğün planı, otomatik alışveriş listesi, market fiyat karşılaştırması',
    metadata: { plan_id: 'starter', tier: 'starter' },
    price: {
      unit_amount: 7900, // ₺79.00 in kuruş
      currency: 'try',
      recurring: { interval: 'month' as const },
      nickname: 'Başlangıç Aylık',
      metadata: { plan_id: 'starter' },
    },
  },
  {
    name: 'TR Diyet Pro',
    description: 'Tüm Başlangıç özellikleri + Diyet koçu, antrenman planları, PDF dışa aktarma, öncelikli destek',
    metadata: { plan_id: 'pro', tier: 'pro' },
    price: {
      unit_amount: 14900, // ₺149.00 in kuruş
      currency: 'try',
      recurring: { interval: 'month' as const },
      nickname: 'Pro Aylık',
      metadata: { plan_id: 'pro' },
    },
  },
];

async function setupProducts() {
  console.log('Setting up Stripe products and prices for TR Diyet...\n');

  for (const productData of products) {
    try {
      // Check if product already exists
      const existingProducts = await stripe.products.list({
        limit: 100,
      });

      let product = existingProducts.data.find(
        (p) => p.metadata?.plan_id === productData.metadata.plan_id
      );

      if (product) {
        console.log(`Product "${productData.name}" already exists (${product.id})`);
        
        // Update product metadata if needed
        await stripe.products.update(product.id, {
          name: productData.name,
          description: productData.description,
          metadata: productData.metadata,
        });
        console.log(`  Updated product metadata`);
      } else {
        // Create new product
        product = await stripe.products.create({
          name: productData.name,
          description: productData.description,
          metadata: productData.metadata,
        });
        console.log(`Created product: ${product.name} (${product.id})`);
      }

      // Check existing prices
      const existingPrices = await stripe.prices.list({
        product: product.id,
        active: true,
      });

      const priceExists = existingPrices.data.some(
        (p) =>
          p.unit_amount === productData.price.unit_amount &&
          p.currency === productData.price.currency &&
          p.recurring?.interval === productData.price.recurring.interval
      );

      if (priceExists) {
        console.log(`  Price already exists for ${productData.name}`);
      } else {
        // Create new price
        const price = await stripe.prices.create({
          product: product.id,
          unit_amount: productData.price.unit_amount,
          currency: productData.price.currency,
          recurring: productData.price.recurring,
          nickname: productData.price.nickname,
          metadata: productData.price.metadata,
        });
        console.log(`  Created price: ${price.nickname} (${price.id}) - ₺${(price.unit_amount || 0) / 100}/month`);
      }

      console.log('');
    } catch (error) {
      console.error(`Error setting up ${productData.name}:`, error);
    }
  }

  console.log('Stripe product setup complete!');
  console.log('\nPricing Summary:');
  console.log('  - Başlangıç: ₺79/ay');
  console.log('  - Pro: ₺149/ay');
}

setupProducts().catch(console.error);
