import React from "react";

export function SpotifyIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.622.622 0 0 1-.857.207c-2.348-1.435-5.304-1.76-8.785-.964a.623.623 0 0 1-.277-1.215c3.809-.87 7.076-.496 9.713 1.115a.623.623 0 0 1 .206.857zm1.224-2.722a.78.78 0 0 1-1.072.257c-2.687-1.652-6.785-2.131-9.965-1.166a.78.78 0 0 1-.973-.519.781.781 0 0 1 .52-.972c3.632-1.102 8.147-.568 11.234 1.328a.78.78 0 0 1 .256 1.072zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71a.937.937 0 1 1-.543-1.793c3.532-1.072 9.404-.865 13.115 1.338a.937.937 0 0 1-.954 1.612z" />
    </svg>
  );
}

export function AppleMusicIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.5 3.2a.8.8 0 0 0-.65-.18l-9.5 1.8a.8.8 0 0 0-.65.78v9.84a3.25 3.25 0 1 0 1.6 2.81V9.53l7.9-1.5v5.41a3.25 3.25 0 1 0 1.6 2.81V3.8a.8.8 0 0 0-.3-.6z" />
    </svg>
  );
}

export function YouTubeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418c-.86.23-1.538.908-1.768 1.768C2 7.746 2 12 2 12s0 4.254.418 5.814c.23.86.908 1.538 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814zM10 15.464V8.536L16 12l-6 3.464z" />
    </svg>
  );
}

export function AudiomackIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M2 15.2c1.2 0 1.8-2.6 2.6-2.6s1.2 4.4 2.2 4.4 1.4-7.8 2.4-7.8 1.4 9.6 2.5 9.6 1.6-12.8 2.6-12.8 1.4 11.4 2.4 11.4 1.2-6.2 2.2-6.2 1.1 4 2.1 4H22v1.6h-1.1c-1.4 0-1.9-2.8-2.2-3.4-.5 1.7-1.1 5.6-2.4 5.6-1.4 0-1.9-6.6-2.3-9.3-.6 4.2-1.2 10.7-2.6 10.7-1.4 0-1.9-6.2-2.3-8.1-.5 2.5-1.1 6.5-2.4 6.5-1.2 0-1.7-2.5-2.1-3.3-.4 1-.9 2.5-2.1 2.5H2v-1.6z" />
    </svg>
  );
}
