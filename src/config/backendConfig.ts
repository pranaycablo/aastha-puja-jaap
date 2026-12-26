/**
 * Centralized production backend URL configuration.
 * Single source of truth for paymentHub, razorpayService, and startupCoordinator.
 */
const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

export const DEFAULT_PRODUCTION_BACKEND_URL =
  'https://aastha-puja-jaap-edge.nitya-jaap-app.workers.dev';

export const BACKEND_BASE_URL = (
  env.VITE_BACKEND_URL || DEFAULT_PRODUCTION_BACKEND_URL
).replace(/\/+$/, '');
