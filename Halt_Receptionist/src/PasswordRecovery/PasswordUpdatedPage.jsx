const HIGHLIGHTS = [
   "Verified listing badge that guests trust",
   "Calendar, rates and channels in one view",
   "Check-in with ID capture and room status",
];

export default function PasswordUpdatedPage({
   onGoToLogin,
   onSecureAccount,
}) {
   return (
      <div className="grid min-h-dvh w-full grid-cols-1 lg:grid-cols-[44%_56%]">
         <aside className="flex flex-col justify-between bg-[#081c42] px-7 py-8 text-white sm:px-12 sm:py-10 lg:px-14">
            <div className="flex items-center gap-2.5">
               <svg className="size-7 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                  <path
                     d="M18 3C11.925 3 7 7.82 7 13.765C7 21.84 18 33 18 33C18 33 29 21.84 29 13.765C29 7.82 24.075 3 18 3Z"
                     fill="#f48a20"
                  />
                  <circle cx="18" cy="13.5" r="6.5" fill="#ffffff" />
                  <text
                     x="18"
                     y="16.2"
                     textAnchor="middle"
                     fill="#081c42"
                     fontSize="8.5"
                     fontWeight="800"
                     fontFamily="system-ui, -apple-system, sans-serif"
                  >
                     H
                  </text>
               </svg>
               <span className="text-base font-bold tracking-wide text-white">HALT</span>
            </div>

            <div className="my-10 max-w-md lg:my-0">
               <h1 className="text-3xl leading-[1.15] font-bold tracking-tight text-white sm:text-[40px]">
                  List your property.
                  <span className="mt-1 block">Run the front desk from anywhere.</span>
               </h1>
               <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#b7c5dc]">
                  Halt Stay for hotel owners and front desk teams: bookings, rooms, check-ins and
                  payouts in one place.
               </p>
            </div>

            <ul className="space-y-3 text-xs text-[#d6e0f0] sm:text-[13px]">
               {HIGHLIGHTS.map((text) => (
                  <li key={text} className="flex items-center gap-3">
                     <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full bg-[#f48a20]"
                     />
                     <span>{text}</span>
                  </li>
               ))}
            </ul>
         </aside>

         <main className="flex items-center justify-center bg-[#faf7f2] px-6 py-12 sm:px-12">
            <div className="w-full max-w-[390px] text-center">
               <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-[#e6f4ea] text-[#15803d]">
                  <svg
                     className="size-4"
                     viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     strokeWidth="2.2"
                     strokeLinecap="round"
                     strokeLinejoin="round"
                     aria-hidden="true"
                  >
                     <polyline points="20 6 9 17 4 12" />
                  </svg>
               </div>

               <h2 className="mt-4 text-[22px] font-bold tracking-tight text-[#0f172a]">
                  Password updated
               </h2>
               <p className="mx-auto mt-1.5 max-w-[320px] text-xs leading-relaxed text-[#64748b]">
                  Log in with your new password. We also sent a confirmation to your email.
               </p>

               <button
                  type="button"
                  onClick={() => onGoToLogin?.()}
                  className="mt-6 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-[#f48a20] px-4 text-xs font-bold text-[#141414] shadow-2xs transition-colors hover:bg-[#e57d14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  Log in
               </button>

               <div className="mt-3 rounded-lg bg-[#fbf2e4] px-3.5 py-2.5 text-xs text-[#64748b]">
                  Did not do this?{" "}
                  <a
                     href="#secure-account"
                     onClick={(e) => {
                        e.preventDefault();
                        if (onSecureAccount) {
                           onSecureAccount();
                        } else {
                           onGoToLogin?.();
                        }
                     }}
                     className="font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
                  >
                     Secure your account.
                  </a>
               </div>
            </div>
         </main>
      </div>
   );
}