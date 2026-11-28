import Image from "next/image";

export default function AdminBootScreen({ message = "Loading your workspace…" }) {
  return (
    <div className="grid min-h-screen place-items-center bg-page px-6 text-ink">
      <div role="status" aria-live="polite" className="flex flex-col items-center gap-5">
        <div className="relative grid h-20 w-20 place-items-center">
          <span className="absolute inset-0 rounded-full border border-brand/20" />
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-brand [animation-duration:1.6s]"
          />
          <Image
            src="/images/logo-icon.png"
            alt=""
            width={44}
            height={44}
            priority
            className="rounded-xl"
          />
        </div>
        <p className="text-sm font-medium text-muted">{message}</p>
      </div>
    </div>
  );
}
