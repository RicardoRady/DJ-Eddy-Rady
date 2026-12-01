import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getMerchById } from '@/lib/catalog';

interface CheckoutCartItem {
  productId: string;
  size: string;
  quantity: number;
}

interface CheckoutRequestBody {
  items: CheckoutCartItem[];
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
}

function generateOrderNumber(): string {
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `ER-${new Date().getFullYear()}-${randomPart}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<CheckoutRequestBody>;

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
      return NextResponse.json(
        { error: 'Please include between 1 and 20 valid merchandise items.' },
        { status: 400 }
      );
    }

    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.trim() : '';
    const shippingAddress =
      typeof body.shippingAddress === 'string' ? body.shippingAddress.trim() : '';

    if (customerName.length < 2 || customerName.length > 100) {
      return NextResponse.json({ error: 'Please provide a valid recipient name.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || customerEmail.length > 160) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (shippingAddress.length < 5 || shippingAddress.length > 280) {
      return NextResponse.json(
        { error: 'Please provide a valid shipping address.' },
        { status: 400 }
      );
    }

    // Authoritative server-side price & catalog verification
    let totalCents = 0;
    let itemCount = 0;
    const summaryParts: string[] = [];
    const stripeLineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

    for (const rawItem of body.items) {
      if (!rawItem || typeof rawItem.productId !== 'string') {
        return NextResponse.json({ error: 'Invalid merchandise item payload.' }, { status: 400 });
      }
      const product = getMerchById(rawItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Unknown product SKU: ${rawItem.productId}` },
          { status: 400 }
        );
      }

      const quantity = Number.isInteger(rawItem.quantity) ? rawItem.quantity : 0;
      if (quantity < 1 || quantity > 10) {
        return NextResponse.json(
          { error: `Quantity for ${product.name} must be between 1 and 10.` },
          { status: 400 }
        );
      }

      const size =
        typeof rawItem.size === 'string' && product.sizes.includes(rawItem.size)
          ? rawItem.size
          : product.sizes[0];

      totalCents += product.priceCents * quantity;
      itemCount += quantity;
      summaryParts.push(`${quantity}x ${product.name} (${size})`);

      stripeLineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${product.name} — ${size}`,
            description: product.material,
          },
          unit_amount: product.priceCents,
        },
        quantity,
      });
    }

    if (itemCount > 50) {
      return NextResponse.json(
        { error: 'Maximum 50 total units per merchandise order.' },
        { status: 400 }
      );
    }

    const orderNumber = generateOrderNumber();
    const itemSummary = summaryParts.join(' · ').slice(0, 580);
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();

    if (stripeKey && stripeKey.startsWith('sk_')) {
      const stripe = new Stripe(stripeKey);
      const baseUrl =
        process.env.APP_URL?.replace(/\/$/, '') ||
        req.headers.get('origin') ||
        'http://localhost:3000';

      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: customerEmail,
        line_items: stripeLineItems,
        metadata: {
          orderNumber,
          customerName,
          shippingAddress,
        },
        success_url: `${baseUrl}/?checkout=success&order=${encodeURIComponent(orderNumber)}#merch`,
        cancel_url: `${baseUrl}/?checkout=cancelled#merch`,
      });

      return NextResponse.json({
        mode: 'stripe',
        checkoutUrl: session.url,
        orderNumber,
        totalCents,
        itemCount,
        itemSummary,
      });
    }

    // Verified interactive sandbox checkout fallback when STRIPE_SECRET_KEY is not configured
    return NextResponse.json({
      mode: 'sandbox',
      orderNumber,
      totalCents,
      itemCount,
      itemSummary,
      validatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Checkout route error:', error);
    return NextResponse.json(
      { error: 'Unable to process checkout request right now. Please try again.' },
      { status: 500 }
    );
  }
}
