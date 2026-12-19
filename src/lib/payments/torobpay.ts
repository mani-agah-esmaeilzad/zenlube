import { config } from "@/lib/config";
import { logger } from "@/lib/logger";

const TOKEN_PATH = "/api/online/v1/oauth/token";
const ELIGIBILITY_PATH = "/api/online/offer/v1/eligible";
const PAYMENT_TOKEN_PATH = "/api/online/payment/v1/token";
const VERIFY_PATH = "/api/online/payment/v1/verify";
const SETTLE_PATH = "/api/online/payment/v1/settle";
const REVERT_PATH = "/api/online/payment/v1/revert";

type TorobPayEnvelope<T> = {
  successful?: boolean;
  response?: T;
  error?: { message?: string; user_message?: string; code?: number };
};

type AccessTokenResponse = { access_token?: string };

export type TorobPayEligibility = {
  eligible: boolean;
  titleMessage?: string;
  description?: string;
};

export type TorobPayCartItem = {
  id: string;
  name: string;
  count: number;
  amount: number;
  category: string;
  commissionType: number;
};

export type TorobPayCart = {
  cartId: string;
  totalAmount: number;
  taxAmount: number;
  shippingAmount: number;
  isTaxIncluded: boolean;
  isShipmentIncluded: boolean;
  cartItems: TorobPayCartItem[];
};

export type TorobPayPaymentRequest = {
  amount: number;
  discountAmount?: number;
  mobile?: string | null;
  returnURL: string;
  transactionId: string;
  cartList: TorobPayCart[];
  address: string;
  postalCode: string;
  customerFullName: string;
  city: string;
  province: string;
  registrationPhoneNumber: string;
};

export type TorobPayPaymentResponse = {
  paymentToken: string;
  paymentPageUrl: string;
};

let tokenCache: { accessToken: string; expiresAt: number } | null = null;
let tokenRequest: Promise<string> | null = null;

function baseUrl() {
  return config.TOROBPAY_BASE_URL.replace(/\/$/, "");
}

function configurationError() {
  if (!config.TOROBPAY_ENABLED) return "درگاه ترب‌پی برای فروشگاه فعال نشده است.";
  if (!config.TOROBPAY_CLIENT_ID || !config.TOROBPAY_CLIENT_SECRET || !config.TOROBPAY_USERNAME || !config.TOROBPAY_PASSWORD) {
    return "تنظیمات فنی ترب‌پی کامل نیست.";
  }
  return null;
}

export function isTorobPayConfigured() {
  return configurationError() === null;
}

function assertConfigured() {
  const error = configurationError();
  if (error) throw new Error(error);
}

async function requestJson<T>(path: string, init: RequestInit, label: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(`${baseUrl()}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
      cache: "no-store",
    });
    const data = await response.json().catch(() => null) as T | null;
    if (!response.ok || !data) {
      const envelope = data as TorobPayEnvelope<unknown> | null;
      const message = envelope?.error?.user_message ?? envelope?.error?.message ?? `HTTP ${response.status}`;
      logger.warn(`TorobPay ${label} failed`, { status: response.status, message });
      throw new Error(message);
    }
    return data;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("ارتباط با ترب‌پی زمان‌بر شد. لطفاً دوباره تلاش کنید.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function requestAccessToken() {
  assertConfigured();
  const basic = Buffer.from(`${config.TOROBPAY_CLIENT_ID}:${config.TOROBPAY_CLIENT_SECRET}`).toString("base64");
  const data = await requestJson<TorobPayEnvelope<AccessTokenResponse> | AccessTokenResponse>(
    TOKEN_PATH,
    {
      method: "POST",
      headers: { Authorization: `Basic ${basic}` },
      body: JSON.stringify({ username: config.TOROBPAY_USERNAME, password: config.TOROBPAY_PASSWORD }),
    },
    "oauth token",
  );
  const token = (data as TorobPayEnvelope<AccessTokenResponse>).response?.access_token
    ?? (data as AccessTokenResponse).access_token;
  if (!token) throw new Error("ترب‌پی توکن دسترسی معتبری برنگرداند.");
  tokenCache = { accessToken: token, expiresAt: Date.now() + 55 * 60 * 1000 };
  return token;
}

async function accessToken() {
  if (tokenCache && tokenCache.expiresAt > Date.now()) return tokenCache.accessToken;
  if (!tokenRequest) tokenRequest = requestAccessToken().finally(() => { tokenRequest = null; });
  return tokenRequest;
}

export async function getTorobPayEligibility(amount: number): Promise<TorobPayEligibility> {
  if (!isTorobPayConfigured()) return { eligible: false };
  if (!Number.isSafeInteger(amount) || amount < 200_000 || amount > 1_000_000_000) return { eligible: false };
  const token = await accessToken();
  const data = await requestJson<TorobPayEnvelope<{ eligible?: boolean; title_message?: string; description?: string }>>(
    `${ELIGIBILITY_PATH}?amount=${amount}`,
    { method: "GET", headers: { Authorization: `Bearer ${token}` } },
    "eligibility",
  );
  return {
    eligible: data.successful === true && data.response?.eligible === true,
    titleMessage: data.response?.title_message,
    description: data.response?.description,
  };
}

export async function requestTorobPayPayment(input: TorobPayPaymentRequest): Promise<TorobPayPaymentResponse> {
  const token = await accessToken();
  const data = await requestJson<TorobPayEnvelope<{ paymentToken?: string; paymentPageUrl?: string }>>(
    PAYMENT_TOKEN_PATH,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        amount: input.amount,
        ...(input.discountAmount ? { discountAmount: input.discountAmount } : {}),
        ...(input.mobile ? { mobile: input.mobile } : {}),
        paymentMethodTypeDto: "ONLINE_CREDIT",
        returnURL: input.returnURL,
        transactionId: input.transactionId,
        cartList: input.cartList,
        address: input.address,
        postalCode: input.postalCode,
        customer_full_name: input.customerFullName,
        city: input.city,
        province: input.province,
        registration_phone_number: input.registrationPhoneNumber,
      }),
    },
    "payment token",
  );
  const paymentToken = data.response?.paymentToken;
  const paymentPageUrl = data.response?.paymentPageUrl;
  if (!paymentToken || !paymentPageUrl) throw new Error("پاسخ شروع پرداخت ترب‌پی ناقص است.");
  return { paymentToken, paymentPageUrl };
}

async function paymentCommand(path: string, paymentToken: string, label: string) {
  const token = await accessToken();
  const data = await requestJson<TorobPayEnvelope<{ transactionId?: string }>>(
    path,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ paymentToken }),
    },
    label,
  );
  if (data.successful !== true) throw new Error(data.error?.user_message ?? data.error?.message ?? `عملیات ${label} ترب‌پی ناموفق بود.`);
  return data.response?.transactionId ?? null;
}

export function verifyTorobPayPayment(paymentToken: string) {
  return paymentCommand(VERIFY_PATH, paymentToken, "verify");
}

export function settleTorobPayPayment(paymentToken: string) {
  return paymentCommand(SETTLE_PATH, paymentToken, "settle");
}

export function revertTorobPayPayment(paymentToken: string) {
  return paymentCommand(REVERT_PATH, paymentToken, "revert");
}

export function buildTorobPayCartList(input: {
  cartId: string;
  totalAmount: number;
  shippingAmount: number;
  items: TorobPayCartItem[];
}): TorobPayCart[] {
  return [{
    cartId: input.cartId,
    totalAmount: input.totalAmount,
    taxAmount: 0,
    shippingAmount: input.shippingAmount,
    isTaxIncluded: false,
    isShipmentIncluded: input.shippingAmount > 0,
    cartItems: input.items,
  }];
}
