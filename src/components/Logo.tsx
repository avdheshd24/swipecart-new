/** Swipecart logo (vector, 595×184). Use variant="white" on dark backgrounds. */
export default function Logo({ variant = "color", className = "h-9 w-auto", priority }: { variant?: "color" | "white"; className?: string; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={variant === "white" ? "/logo-white.svg" : "/logo.svg"} alt="Swipecart" width={116} height={36} className={className} fetchPriority={priority ? "high" : undefined} decoding="async" />
  );
}
