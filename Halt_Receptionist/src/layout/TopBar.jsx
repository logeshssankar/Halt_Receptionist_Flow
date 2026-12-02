export default function TopBar({
   open,
   setOpen,
   toggleRef,
   search,
   setSearch,
   loading,
   clockLabel,
   isSampleData,
   apiNotice,
   onRetry,
}) {
   return (
      <>
         <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 py-2.5 sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
               <button
                  ref={toggleRef}
                  type="button"
                  id="sb-app-toggle"
                  onClick={() => setOpen(true)}
                  aria-label="Menu"
                  aria-expanded={open ? "true" : "false"}
                  aria-controls="sb-app-side"
                  className="-ml-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42] lg:hidden"
               >
                  <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                     <path d="M4 5h16" />
                     <path d="M4 12h16" />
                     <path d="M4 19h16" />
                  </svg>
               </button>

               <div className="relative w-full max-w-sm">
                  <svg
                     className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400"
                     viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     strokeWidth="2"
                     strokeLinecap="round"
                     strokeLinejoin="round"
                     aria-hidden="true"
                  >
                     <circle cx="11" cy="11" r="8" />
                     <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                     type="search"
                     value={search}
                     onChange={(e) => setSearch(e.target.value)}
                     placeholder="Search guest, booking ref, phone or room"
                     aria-label="Search guest, booking ref, phone or room"
                     className="h-8 w-full rounded-lg border border-slate-200 bg-[#f8fafc] pr-3 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#081c42] focus:bg-white focus:outline-hidden"
                  />
               </div>
            </div>

            <div className="flex items-center gap-2">
               {loading && (
                  <span className="text-[11px] font-medium text-slate-500">Syncing…</span>
               )}
               <span className="hidden rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 tabular-nums sm:inline-flex">
                  {clockLabel}
               </span>
               <span className="inline-flex items-center rounded-md bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-amber-800 ring-1 ring-amber-200/80">
                  {isSampleData ? "SAMPLE DATA" : "LIVE"}
               </span>
            </div>
         </header>

         {apiNotice && (
            <div className="flex items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 sm:px-6">
               <span>{apiNotice}</span>
               <button
                  type="button"
                  onClick={onRetry}
                  className="cursor-pointer font-semibold underline hover:text-amber-950"
               >
                  Retry
               </button>
            </div>
         )}
      </>
   );
}