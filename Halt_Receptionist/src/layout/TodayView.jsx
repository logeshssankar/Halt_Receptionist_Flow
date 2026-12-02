import { useState } from "react";
import { checkOutBooking, isBackendConfigured, triggerAttentionAction } from "../api/frontDesk";
import { BAR_STYLES, DOT_STYLES, STATUS_STYLES } from "../data/styles";

export default function TodayView({ dashboard, search, onNavigate, onRefresh, onNotice }) {
   const [checkedOutRefs, setCheckedOutRefs] = useState([]);
   const [busyRef, setBusyRef] = useState(null);

   const q = search.trim().toLowerCase();

   const filteredArrivals = q
      ? dashboard.arrivalsToday.filter(
           (a) =>
              a.guest.toLowerCase().includes(q) ||
              a.ref.toLowerCase().includes(q) ||
              a.room.toLowerCase().includes(q) ||
              a.subtitle.toLowerCase().includes(q)
        )
      : dashboard.arrivalsToday;

   const filteredDepartures = q
      ? dashboard.departuresToday.filter(
           (d) =>
              d.guest.toLowerCase().includes(q) ||
              d.ref.toLowerCase().includes(q) ||
              d.room.toLowerCase().includes(q)
        )
      : dashboard.departuresToday;

   const toggleCheckout = async (ref) => {
      if (busyRef) return;
      const alreadyCheckedOut = checkedOutRefs.includes(ref);
      const nextState = !alreadyCheckedOut;

      setCheckedOutRefs((prev) => (nextState ? [...prev, ref] : prev.filter((r) => r !== ref)));

      if (!isBackendConfigured() || !nextState) return;

      setBusyRef(ref);
      try {
         await checkOutBooking(ref);
      } catch (err) {
         setCheckedOutRefs((prev) => prev.filter((r) => r !== ref));
         onNotice?.(`Could not sync checkout for ${ref}: ${err.message}`);
      } finally {
         setBusyRef(null);
      }
   };

   const handleAttentionClick = async (item) => {
      if (item.id === "form-c") {
         onNavigate("check-in");
      } else if (item.id === "maintenance") {
         onNavigate("rooms");
      }
      if (!isBackendConfigured()) return;
      try {
         await triggerAttentionAction(item.id, item.action);
         onRefresh?.();
      } catch (err) {
         onNotice?.(`Action failed: ${err.message}`);
      }
   };

   return (
      <div className="space-y-4">

         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Today at the front desk
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Arrivals, departures and what needs attention before 18:00
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={() => onNavigate("check-in")}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  Walk-in booking
               </button>
               <button
                  type="button"
                  onClick={() => onNavigate("check-in")}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-3.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
               >
                  Scan guest ID
               </button>
            </div>
         </div>

         <section aria-label="Summary metrics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  ARRIVALS
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {dashboard.summary.arrivals.count}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {dashboard.summary.arrivals.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  DEPARTURES
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {dashboard.summary.departures.count}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {dashboard.summary.departures.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  IN-HOUSE
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {dashboard.summary.inHouse.count}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {dashboard.summary.inHouse.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  OCCUPANCY
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {dashboard.summary.occupancy.percent}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {dashboard.summary.occupancy.subtext}
               </div>
            </div>
         </section>

         <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">

            <div className="rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-7">
               <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <h2 className="text-sm font-bold text-slate-900">Arrivals today</h2>
                  <span className="text-xs text-slate-400">
                     {dashboard.summary.arrivals.count} expected
                  </span>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                     <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                           <th className="py-2.5 pr-2 pl-4">GUEST</th>
                           <th className="px-2 py-2.5">REF</th>
                           <th className="px-2 py-2.5">ROOM</th>
                           <th className="px-2 py-2.5 text-center">NIGHTS</th>
                           <th className="px-2 py-2.5">ETA</th>
                           <th className="py-2.5 pr-3 pl-2">STATUS</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredArrivals.map((row) => {
                           const tone = STATUS_STYLES[row.tone] ?? STATUS_STYLES.slate;
                           return (
                              <tr key={row.ref} className="transition-colors hover:bg-slate-50/80">
                                 <td className="py-2.5 pr-2 pl-4">
                                    <div className="font-semibold text-slate-900">{row.guest}</div>
                                    <div className="text-[11px] text-slate-400">{row.subtitle}</div>
                                 </td>
                                 <td className="px-2 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                    {row.ref}
                                 </td>
                                 <td className="px-2 py-2.5 text-slate-700 whitespace-nowrap">{row.room}</td>
                                 <td className="px-2 py-2.5 text-center text-slate-600 tabular-nums">
                                    {row.nights}
                                 </td>
                                 <td className="px-2 py-2.5 text-slate-600 tabular-nums whitespace-nowrap">
                                    {row.eta}
                                 </td>
                                 <td className="py-2.5 pr-2 pl-2 whitespace-nowrap">
                                    <div className="flex items-center justify-between gap-2">
                                       <span
                                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${tone.badge}`}
                                       >
                                          {row.status}
                                       </span>
                                       <span
                                          aria-hidden="true"
                                          className={`h-7 w-1 shrink-0 rounded-full ${tone.bar}`}
                                       />
                                    </div>
                                 </td>
                              </tr>
                           );
                        })}
                     </tbody>
                  </table>
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-5">
               <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <h2 className="text-sm font-bold text-slate-900">Departures today</h2>
                  <span className="text-xs text-slate-400">
                     {dashboard.summary.departures.count} due out
                  </span>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                     <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                           <th className="py-2.5 pr-2 pl-4">GUEST</th>
                           <th className="px-2 py-2.5">ROOM</th>
                           <th className="px-2 py-2.5">DUE</th>
                           <th className="px-2 py-2.5">FOLIO</th>
                           <th className="py-2.5 pr-4 pl-2 text-right" />
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredDepartures.map((row) => {
                           const isCheckedOut = checkedOutRefs.includes(row.ref) || Boolean(row.checkedOut);
                           return (
                              <tr key={row.ref} className="transition-colors hover:bg-slate-50/80">
                                 <td className="py-2.5 pr-2 pl-4">
                                    <div className="font-semibold text-slate-900">{row.guest}</div>
                                    <div className="font-mono text-[11px] text-slate-400">{row.ref}</div>
                                 </td>
                                 <td className="px-2 py-2.5 font-medium text-slate-800 tabular-nums">
                                    {row.room}
                                 </td>
                                 <td className="px-2 py-2.5 text-slate-600 tabular-nums">{row.due}</td>
                                 <td className="px-2 py-2.5 whitespace-nowrap">
                                    {row.settled ? (
                                       <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80 ring-inset">
                                          Settled
                                       </span>
                                    ) : (
                                       <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/80 ring-inset tabular-nums">
                                          {row.folio}
                                       </span>
                                    )}
                                 </td>
                                 <td className="py-2.5 pr-4 pl-2 text-right whitespace-nowrap">
                                    <button
                                       type="button"
                                       disabled={busyRef === row.ref}
                                       onClick={() => toggleCheckout(row.ref)}
                                       className={
                                          isCheckedOut
                                             ? "cursor-pointer rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700"
                                             : "cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                                       }
                                    >
                                       {isCheckedOut ? "Checked out" : "Check out"}
                                    </button>
                                 </td>
                              </tr>
                           );
                        })}
                     </tbody>
                  </table>
               </div>
            </div>
         </section>

         <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">

            <div className="rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-7">
               <div className="border-b border-slate-100 px-4 py-3">
                  <h2 className="text-sm font-bold text-slate-900">Needs attention</h2>
               </div>

               <ul className="divide-y divide-slate-100">
                  {dashboard.attentionItems.map((item) => (
                     <li
                        key={item.id}
                        className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-slate-50/70"
                     >
                        <div className="flex min-w-0 items-start gap-3">
                           <span
                              aria-hidden="true"
                              className={`mt-1.5 size-2 shrink-0 rounded-full ${DOT_STYLES[item.tone] ?? "bg-slate-400"}`}
                           />
                           <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 sm:text-[13px]">
                                 {item.title}
                              </div>
                              <div className="mt-0.5 text-xs text-slate-500">
                                 {item.description}
                              </div>
                           </div>
                        </div>

                        <button
                           type="button"
                           onClick={() => handleAttentionClick(item)}
                           className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                           {item.action}
                        </button>
                     </li>
                  ))}
               </ul>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs xl:col-span-5">
               <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Housekeeping</h2>
                  <span className="text-xs text-slate-400">
                     {dashboard.housekeeping.totalRooms} rooms
                  </span>
               </div>

               <div className="mt-4 space-y-3.5">
                  {dashboard.housekeeping.stats.map((stat) => (
                     <div key={stat.label}>
                        <div className="flex items-center justify-between text-xs">
                           <span className="font-medium text-slate-700">{stat.label}</span>
                           <span className="text-slate-500 tabular-nums">{stat.count}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                           <div
                              className={`h-full rounded-full ${BAR_STYLES[stat.tone] ?? "bg-slate-400"}`}
                              style={{ width: stat.percent }}
                           />
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>
      </div>
   );
}