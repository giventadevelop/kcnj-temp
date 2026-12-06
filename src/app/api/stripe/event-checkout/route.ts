export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { guestCheckoutBlocked } from '@/lib/site-features/siteFlags';
import { createStripeCheckoutSession } from '@/lib/stripe/checkout';
import { auth } from '@clerk/nextjs/server';
import { getAppUrlFromRequestHeaders } from '@/lib/env';
import type { EventTicketTypeDTO } from '@/types';

type CheckoutCartItem = { ticketType: EventTicketTypeDTO; quantity: number };

/**
 * Prices every cart line from the backend ticket types, never from the browser.
 * The route is open to guests, so name, description and price come from the server copy,
 * the ticket type must belong to this event and be active, and quantities must be whole numbers 1-100.
 */
async function priceCartFromBackend(
  cart: unknown,
  eventId: unknown
): Promise<{ cart: CheckoutCartItem[] } | { error: string }> {
  if (!Array.isArray(cart) || cart.length === 0) return { error: 'Cart is empty' };
  const ids = Array.from(
    new Set(cart.map((c) => Number(c?.ticketType?.id)).filter((n) => Number.isInteger(n) && n > 0))
  );
  if (ids.length === 0) return { error: 'Cart has no ticket types' };
  const baseUrl = await getAppUrlFromRequestHeaders();
  const res = await fetch(
    `${baseUrl}/api/proxy/event-ticket-types?id.in=${ids.join(',')}&size=${ids.length}`,
    { cache: 'no-store' }
  );
  if (!res.ok) return { error: 'Could not load ticket prices' };
  const data = await res.json();
  const list: EventTicketTypeDTO[] = Array.isArray(data) ? data : Array.isArray(data?.content) ? data.content : [];
  const byId = new Map(list.map((t) => [Number(t.id), t]));
  const wantedEvent = Number(eventId);
  const priced: CheckoutCartItem[] = [];
  for (const item of cart) {
    const serverType = byId.get(Number(item?.ticketType?.id));
    const quantity = Number(item?.quantity);
    if (!serverType || serverType.isActive === false) return { error: 'A ticket type is not available' };
    const typeEventId = Number(serverType.event?.id ?? (serverType as { eventId?: number }).eventId);
    if (Number.isFinite(wantedEvent) && Number.isFinite(typeEventId) && typeEventId !== wantedEvent) {
      return { error: 'A ticket type does not belong to this event' };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) return { error: 'Invalid ticket quantity' };
    priced.push({ ticketType: serverType, quantity });
  }
  return { cart: priced };
}

export async function POST(req: NextRequest) {
  // Guest checkout is a per-tenant switch (tenant_settings.guest_checkout_enabled, super admin only).
  if (await guestCheckoutBlocked()) {
    return new NextResponse('Please sign in to buy tickets.', { status: 401 });
  }
  try {
    const body = await req.json();
    const { cart, discountCodeId, eventId, email, phone } = body;

    if (!email) {
      return new NextResponse('Email is required for guest checkout', { status: 400 });
    }

    // Safely handle auth - allow both authenticated and guest users
    let userId = null;
    let clerkEmail = null;
    let clerkName = null;
    let clerkPhone = null;
    let clerkImageUrl = null;

    try {
      const authResult = await auth();
      userId = authResult?.userId || null;

      // Extract Clerk user data if authenticated
      if (authResult?.sessionClaims) {
        const claims = authResult.sessionClaims;
        clerkEmail = claims.email || null;
        clerkName = claims.firstName && claims.lastName
          ? `${claims.firstName} ${claims.lastName}`.trim()
          : claims.firstName || claims.lastName || null;
        clerkPhone = claims.phoneNumber || null;
        clerkImageUrl = claims.imageUrl || null;
      }
    } catch (authError) {
      // If auth fails (guest user), continue without userId
      console.log('Guest checkout - no authentication required');
      userId = null;
    }

    const userArg = {
      email,
      phone,
      ...(userId ? { clerkUserId: userId } : {}),
      ...(clerkEmail ? { clerkEmail } : {}),
      ...(clerkName ? { clerkName } : {}),
      ...(clerkPhone ? { clerkPhone } : {}),
      ...(clerkImageUrl ? { clerkImageUrl } : {}),
    } as {
      email: string;
      phone?: string;
      clerkUserId?: string;
      clerkEmail?: string;
      clerkName?: string;
      clerkPhone?: string;
      clerkImageUrl?: string;
    };

    const priced = await priceCartFromBackend(cart, eventId);
    if ('error' in priced) {
      return new NextResponse(priced.error, { status: 400 });
    }

    const stripeSession = await createStripeCheckoutSession(priced.cart, userArg, discountCodeId, eventId);

    return NextResponse.json({ url: stripeSession.url });
  } catch (error) {
    console.error('[STRIPE_CHECKOUT_ERROR]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}