import { getUncachableStripeClient } from '../server/stripeClient';

async function createProducts() {
  console.log('Creating Stripe products for TR Diyet & Fitness...');
  
  const stripe = await getUncachableStripeClient();

  // Check if products already exist
  const existingProducts = await stripe.products.search({ query: "name:'Başlangıç'" });
  if (existingProducts.data.length > 0) {
    console.log('Products already exist, skipping creation.');
    return;
  }

  // Create Başlangıç (Starter) Plan
  console.log('Creating Başlangıç plan...');
  const starterProduct = await stripe.products.create({
    name: 'Başlangıç',
    description: 'Ciddi hedefler için ideal plan. Sınırsız AI öğün planı, alışveriş listesi ve analiz raporları içerir.',
    metadata: {
      plan_id: 'starter',
      tier: 'starter',
    },
  });

  const starterPrice = await stripe.prices.create({
    product: starterProduct.id,
    unit_amount: 14900, // 149.00 TRY in kuruş
    currency: 'try',
    recurring: { interval: 'month' },
    nickname: 'Başlangıç Aylık',
    metadata: {
      plan_id: 'starter',
    },
  });

  console.log(`Created Başlangıç: Product ID: ${starterProduct.id}, Price ID: ${starterPrice.id}`);

  // Create Pro Plan
  console.log('Creating Pro plan...');
  const proProduct = await stripe.products.create({
    name: 'Pro',
    description: 'Maksimum sonuçlar için premium plan. Kişiselleştirilmiş koçluk, antrenman planları ve aile planı içerir.',
    metadata: {
      plan_id: 'pro',
      tier: 'pro',
    },
  });

  const proPrice = await stripe.prices.create({
    product: proProduct.id,
    unit_amount: 29900, // 299.00 TRY in kuruş
    currency: 'try',
    recurring: { interval: 'month' },
    nickname: 'Pro Aylık',
    metadata: {
      plan_id: 'pro',
    },
  });

  console.log(`Created Pro: Product ID: ${proProduct.id}, Price ID: ${proPrice.id}`);

  console.log('\nAll products created successfully!');
  console.log('\nProducts will be synced to database automatically via webhooks.');
}

createProducts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error creating products:', error);
    process.exit(1);
  });
