import { SCHOOL_PROFILE } from '../data/schoolData';
import type { SchoolProfile } from '../types/school';

interface WhatsAppFloatingButtonProps {
  schoolProfile?: SchoolProfile;
}

export function WhatsAppFloatingButton({
  schoolProfile = SCHOOL_PROFILE,
}: WhatsAppFloatingButtonProps) {
  return (
    <a
      href={schoolProfile.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat directly with ${schoolProfile.name} on WhatsApp`}
      className="no-print fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center gap-2.5 rounded-full border border-white/25 bg-[#0F766E] text-white shadow-lg transition-transform duration-150 hover:scale-[1.04] hover:bg-[#0D5C56] focus-visible:ring-2 focus-visible:ring-[#7D1D25] focus-visible:ring-offset-2 sm:h-12 sm:w-auto sm:px-5"
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-6 w-6 shrink-0"
      >
        <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.1-1.34a9.97 9.97 0 0 0 4.94 1.31h.01c5.52 0 10.01-4.49 10.01-10.02A9.95 9.95 0 0 0 12.04 2Zm5.83 14.21c-.25.7-1.44 1.34-2 1.42-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.62-2.98-1.28-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.08.92 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.31.32-.13.62.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.65-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.28.1 1.74.82 2.04.97.3.15.5.22.57.35.08.12.08.73-.17 1.43Z" />
      </svg>
      <span className="hidden whitespace-nowrap text-xs font-semibold tracking-wide sm:inline">
        WhatsApp Us
      </span>
    </a>
  );
}
