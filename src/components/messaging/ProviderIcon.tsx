import { MessageCircle, MessageSquare, Music2, Send } from "lucide-react";
import type { MessagingProvider } from "../../types/messaging";

export function ProviderIcon({
  provider,
  size = 16,
  className = "",
}: {
  provider: MessagingProvider | string;
  size?: number;
  className?: string;
}) {
  if (provider === "telegram") return <Send size={size} className={className} />;
  if (provider === "messenger") return <MessageCircle size={size} className={className} />;
  if (provider === "tiktok") return <Music2 size={size} className={className} />;
  return <MessageSquare size={size} className={className} />;
}
