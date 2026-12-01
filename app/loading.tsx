import Image from 'next/image';

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading DJ Eddy Rady"
      className="min-h-screen bg-[#050505] flex flex-col items-center justify-center px-6"
    >
      <div className="flex flex-col items-center gap-6">
        <Image
          src="/assets/aistudio/DJ_Eddy_Rady_Logo-01_daecdc41.svg"
          alt="DJ Eddy Rady"
          width={260}
          height={66}
          priority
          referrerPolicy="no-referrer"
          className="h-12 sm:h-16 w-auto brightness-0 invert animate-pulse"
        />
        <div className="w-40 sm:w-48 h-[1.5px] bg-[#27272A] overflow-hidden">
          <div className="h-full w-1/2 bg-white animate-pulse" />
        </div>
      </div>
    </div>
  );
}
