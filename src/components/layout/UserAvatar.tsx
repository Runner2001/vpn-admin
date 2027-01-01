import { useState } from "react";

interface UserAvatarProps {
  name: string;
  photoURL?: string;
  className?: string;
}

/**
 * Circular user avatar. Uses the Firebase profile photo when available and
 * falls back to the user's initial if there is no photo or the image fails.
 */
export function UserAvatar({ name, photoURL, className = "" }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const initial = (name.trim().charAt(0) || "A").toUpperCase();
  const sizeClasses = "h-8 w-8 shrink-0 rounded-full";

  if (photoURL && failedUrl !== photoURL) {
    return (
      <img
        src={photoURL}
        alt=""
        onError={() => setFailedUrl(photoURL)}
        className={`${sizeClasses} object-cover ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClasses} inline-flex items-center justify-center bg-white/20 font-ds-english text-ds-english-caption font-ds-semibold text-white ${className}`}
    >
      {initial}
    </span>
  );
}
