import type {
  ClaimedPayment,
  ConfirmPaymentContext,
  ConfirmPaymentResult,
} from "../../domain/payments/entities";

export interface ConfirmPaymentOutlineClient {
  getUsageBytes(outlineKeyId: string, opts: { fresh: true }): Promise<number>;
  removeDataLimit(outlineKeyId: string): Promise<void>;
  setDataLimit(outlineKeyId: string, bytes: number): Promise<void>;
  createKey(name: string): Promise<{ id: string; accessUrl: string }>;
  deleteKey(outlineKeyId: string): Promise<void>;
}

export interface ConfirmPaymentCommitInput {
  paymentId: number;
  paymentType: string;
  context: ConfirmPaymentContext;
  isRenewal: boolean;
  newKeyDocId: number | null;
  outlineKeyId: string;
  accessUrl: string;
  keyName: string;
  usedBytes: number;
  publicToken: string;
  startDate: string;
  expiryDate: Date;
  now: Date;
}

export interface ConfirmPaymentPersistencePort {
  claimPayment(paymentId: number): Promise<ClaimedPayment>;
  loadContext(payment: ClaimedPayment): Promise<ConfirmPaymentContext>;
  allocateAccessKeyId(): Promise<number>;
  commitConfirmation(input: ConfirmPaymentCommitInput): Promise<void>;
  releaseClaim(paymentId: number): Promise<void>;
  invalidateCache(): void;
  generatePublicToken(): string;
}

export interface ConfirmPaymentOutlinePort {
  forServer(server: { id: number; name: string; apiUrl: string }): ConfirmPaymentOutlineClient;
}

export type ConfirmPaymentUseCase = (paymentId: string | number) => Promise<ConfirmPaymentResult>;
