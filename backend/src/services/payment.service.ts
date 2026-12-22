import { prisma } from "../config/prisma";
import { gymModel } from "../models/gym.model";
import { paymentModel } from "../models/payment.model";
import { planModel } from "../models/plan.model";
import { subscriptionModel } from "../models/subscription.model";
import { getPaymentProvider } from "../payments";
import { AppError, notFound } from "../utils/app-error";

function newReference(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

/**
 * Starts a payment for a membership plan.
 *
 * The amount always comes from the plan row, never from the request body, and
 * the subscription is only activated after the provider result is verified.
 */
export async function initiatePayment(memberId: string, planId: string, phone: string) {
  const plan = await planModel.findForPayment(planId);

  if (!plan || !plan.isActive) throw notFound("Plan not found or inactive.");
  if (plan.gym.status !== "active") {
    throw new AppError(409, "GYM_INACTIVE", "This gym is not accepting payments right now.");
  }

  // Joining the gym happens on the first purchase.
  await gymModel.upsertMembership(plan.gymId, memberId);

  const provider = getPaymentProvider();
  const reference = newReference(provider.isDemo ? "DEMO" : "MPESA");

  const payment = await paymentModel.create({
    gymId: plan.gymId,
    memberId,
    planId: plan.id,
    provider: provider.name,
    amountKes: plan.priceKes,
    phone,
    status: "pending",
    providerReference: reference,
    isDemo: provider.isDemo,
  });

  let verified;
  try {
    const initiated = await provider.initiate({
      paymentId: payment.id,
      amountKes: plan.priceKes,
      phone,
      reference,
      description: `GYMFLOW ${plan.name}`,
    });
    verified = await provider.verify(initiated.providerReference);
  } catch (error) {
    await paymentModel.update(payment.id, {
      status: "failed",
      failureReason: error instanceof Error ? error.message : "Provider error.",
      completedAt: new Date(),
    });
    if (error instanceof AppError) throw error;
    throw new AppError(
      502,
      "PAYMENT_FAILED",
      "The payment provider did not complete the request. No membership was activated.",
    );
  }

  return finalizePayment(payment.id, verified);
}

/** Applies a provider result once. Repeated calls are safe. */
export async function finalizePayment(
  paymentId: string,
  result: {
    status: "successful" | "failed" | "cancelled";
    providerReference: string;
    receipt?: string;
    failureReason?: string;
  },
) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { id: paymentId },
      include: { plan: { select: { durationDays: true, name: true } } },
    });

    if (!payment) throw notFound("Payment not found.");
    if (payment.status !== "pending") {
      return {
        id: payment.id,
        status: payment.status,
        amountKes: payment.amountKes,
        receipt: payment.mpesaReceipt,
        isDemo: payment.isDemo,
        subscriptionId: payment.subscriptionId,
      };
    }

    if (result.status !== "successful") {
      await paymentModel.update(
        payment.id,
        {
          status: result.status,
          failureReason: result.failureReason ?? "Payment was not completed.",
          completedAt: new Date(),
        },
        tx,
      );
      throw new AppError(
        402,
        "PAYMENT_FAILED",
        "The payment did not complete. No membership was activated.",
      );
    }

    const startsOn = new Date();
    const endsOn = new Date(startsOn);
    endsOn.setDate(endsOn.getDate() + (payment.plan?.durationDays ?? 30));

    const subscription = await subscriptionModel.create(
      {
        gymId: payment.gymId,
        memberId: payment.memberId,
        planId: payment.planId!,
        status: "active",
        startsOn,
        endsOn,
      },
      tx,
    );

    const updated = await paymentModel.update(
      payment.id,
      {
        status: "successful",
        subscription: { connect: { id: subscription.id } },
        mpesaReceipt: result.receipt ?? null,
        providerReference: result.providerReference,
        completedAt: new Date(),
      },
      tx,
    );

    return {
      id: updated.id,
      status: updated.status,
      amountKes: updated.amountKes,
      receipt: updated.mpesaReceipt,
      isDemo: updated.isDemo,
      subscriptionId: subscription.id,
    };
  });
}

export function listMyPayments(memberId: string) {
  return paymentModel.listForMember(memberId);
}

export async function getPayment(memberId: string, paymentId: string) {
  const payment = await paymentModel.findDetailedForMember(paymentId);
  if (!payment || payment.memberId !== memberId) throw notFound("Payment not found.");
  return payment;
}
