// Shared messaging domain constants and defaults.

import type { MessagingProvider, MessagingSettings } from "./entities";

export const DEFAULT_WORKSPACE_ID = "default";

export const CONVERSATION_CATEGORIES = [
  "New Inquiry",
  "Pricing Inquiry",
  "Purchase Inquiry",
  "Payment",
  "Renewal",
  "Technical Support",
  "General Question",
];

export const QUICK_REPLY_CATEGORIES = [
  "VPN Pricing",
  "How to Purchase",
  "Supported Devices",
  "Installation Instructions",
  "Payment Methods",
  "Subscription Renewal",
  "Connection Troubleshooting",
];

export const PROVIDER_LABELS: Record<MessagingProvider, string> = {
  telegram: "Telegram",
  messenger: "Facebook Messenger",
  tiktok: "TikTok",
};

export const DEFAULT_MESSAGING_SETTINGS: MessagingSettings = {
  workspaceId: DEFAULT_WORKSPACE_ID,
  policies: "",
  businessHours: { enabled: false, start: "09:00", end: "18:00", timezone: "UTC" },
  automation: {
    enabled: false,
    welcomeEnabled: false,
    welcomeMessage: "",
    businessHoursMessage: "",
    faqAutoReplyEnabled: false,
    handoverMessage: "",
  },
};
