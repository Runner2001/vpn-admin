// Domain errors that map cleanly to HTTP responses.

export class MessagingError extends Error {
  constructor(message, opts = {}) {
    super(message);
    this.name = "MessagingError";
    this.status = opts.status || 500;
    this.code = opts.code || "INTERNAL_ERROR";
    this.details = opts.details;
  }
}

export class ConflictError extends MessagingError {
  constructor(message = "Resource already exists.") {
    super(message, { status: 409, code: "CONFLICT" });
    this.name = "ConflictError";
  }
}

export class ProviderNotConfiguredError extends MessagingError {
  constructor(provider, missing = []) {
    const suffix = missing.length ? ` Missing configuration: ${missing.join(", ")}.` : "";
    super(
      `${provider} integration is not configured or approved in this deployment.${suffix}`,
      { status: 503, code: "PROVIDER_NOT_CONFIGURED", details: { provider, missing } }
    );
    this.name = "ProviderNotConfiguredError";
  }
}

export class ProviderNotImplementedError extends MessagingError {
  constructor(provider, message) {
    super(message || `${provider} integration is not enabled yet.`, {
      status: 501,
      code: "PROVIDER_NOT_IMPLEMENTED",
      details: { provider },
    });
    this.name = "ProviderNotImplementedError";
  }
}

export class AiNotConfiguredError extends MessagingError {
  constructor() {
    super("AI is not configured. Add AI_API_KEY (and optionally AI_MODEL, AI_BASE_URL) in Vercel Environment Variables.", {
      status: 503,
      code: "AI_NOT_CONFIGURED",
    });
    this.name = "AiNotConfiguredError";
  }
}

export class AiProviderError extends MessagingError {
  constructor(message = "The AI provider request failed.") {
    super(message, { status: 502, code: "AI_PROVIDER_ERROR" });
    this.name = "AiProviderError";
  }
}
