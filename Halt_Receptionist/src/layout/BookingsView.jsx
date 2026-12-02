import { useEffect, useState } from "react";
import { fetchBookings, isBackendConfigured, updateBookingStatus } from "../api/frontDesk";
import { INITIAL_BOOKINGS } from "../data/frontDeskData";
import { BOOKING_FILTERS } from "../data/bookingfilters";

export default function BookingsView({ currentProperty, search, reloadToken, onNavigate, onRefresh }) {
   const [bookingsList, setBookingsList] = useState(INITIAL_BOOKINGS);
   const [bookingFilter, setBookingFilter] = useState("all-upcoming");
   const [selectedBookingRef, setSelectedBookingRef] = useState("HT-0428");
   const [bookingStatusMap, setBookingStatusMap] = useState({});
   const [bookingNotice, setBookingNotice] = useState(null);
   const [bookingBusy, setBookingBusy] = useState(false);

   useEffect(() => {
      if (!isBackendConfigured()) return undefined;

      const controller = new AbortController();
      fetchBookings({
         propertyId: currentProperty?.id,
         filter: bookingFilter,
         query: search,
         signal: controller.signal,
      })
         .then((data) => {
            if (Array.isArray(data)) {
               setBookingsList(data);
            } else if (Array.isArray(data?.items)) {
               setBookingsList(data.items);
            }
         })
         .catch((err) => {
            if (err.name !== "AbortError") {
               console.warn("Using sample bookings:", err.message);
            }
         });

      return () => controller.abort();
   }, [currentProperty?.id, bookingFilter, search, reloadToken]);

   const q = search.trim().toLowerCase();

   const visibleBookings = bookingsList.filter((b) => {
      const customStatus = bookingStatusMap[b.ref];
      const matchesFilter =
         bookingFilter === "all-upcoming"
            ? customStatus !== "cancelled"
            : customStatus === bookingFilter ||
              (Array.isArray(b.categories) && b.categories.includes(bookingFilter));

      if (!matchesFilter) return false;
      if (!q) return true;
      return (
         b.ref.toLowerCase().includes(q) ||
         b.guest.toLowerCase().includes(q) ||
         b.source.toLowerCase().includes(q) ||
         b.room.toLowerCase().includes(q) ||
         (b.phone && b.phone.toLowerCase().includes(q))
      );
   });

   const activeBooking =
      visibleBookings.find((b) => b.ref === selectedBookingRef) ??
      bookingsList.find((b) => b.ref === selectedBookingRef) ??
      visibleBookings[0] ??
      bookingsList[0];

   const handleExportBookings = () => {
      const headers = ["Ref", "Guest", "Source", "Room", "Dates", "Nights", "Paid", "Status"];
      const lines = [
         headers.join(","),
         ...visibleBookings.map((b) =>
            [
               b.ref,
               `"${b.guest}"`,
               `"${b.source}"`,
               `"${b.room}"`,
               `"${b.dates}"`,
               b.nights,
               `"${b.paid}"`,
               `"${b.status}"`,
            ].join(",")
         ),
      ];
      const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${currentProperty?.id ?? "property"}-bookings.csv`;
      link.click();
      URL.revokeObjectURL(url);
      setBookingNotice(`Exported ${visibleBookings.length} bookings to CSV.`);
   };

   const handleBookingAction = async (ref, nextAction) => {
      if (!ref || bookingBusy) return;
      setBookingNotice(null);

      setBookingStatusMap((prev) => ({ ...prev, [ref]: nextAction }));
      setBookingNotice(
         nextAction === "checked-out"
            ? `Marked booking ${ref} as checked out.`
            : `Marked booking ${ref} as no-show.`
      );

      if (!isBackendConfigured()) return;

      setBookingBusy(true);
      try {
         await updateBookingStatus(ref, nextAction);
         onRefresh?.();
      } catch (err) {
         setBookingNotice(`Could not sync status for ${ref}: ${err.message}`);
      } finally {
         setBookingBusy(false);
      }
   };

   return (
      <div className="space-y-4">

         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Bookings
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Search and manage every reservation for this property
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={handleExportBookings}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
               >
                  Export
               </button>
               <button
                  type="button"
                  onClick={() => onNavigate("check-in")}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473]"
               >
                  New booking
               </button>
            </div>
         </div>

    
         <div className="flex flex-wrap items-center gap-2">
            {BOOKING_FILTERS.map((pill) => {
               const isSelected = bookingFilter === pill.id;
               return (
                  <button
                     key={pill.id}
                     type="button"
                     onClick={() => setBookingFilter(pill.id)}
                     className={
                        isSelected
                           ? "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#0b2556] px-3.5 text-xs font-semibold text-white shadow-2xs"
                           : "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                     }
                  >
                     <span>{pill.label}</span>
                     <span
                        className={
                           isSelected
                              ? "text-[11px] font-semibold text-white/90 tabular-nums"
                              : "text-[11px] text-slate-400 tabular-nums"
                        }
                     >
                        {pill.count}
                     </span>
                  </button>
               );
            })}
         </div>

         {bookingNotice && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {bookingNotice}
            </div>
         )}

         <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-8">
               <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <h2 className="text-sm font-bold text-slate-900">Bookings</h2>
                  <span className="font-mono text-[11px] text-slate-400">
                     GET /bookings
                  </span>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                     <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                           <th className="py-2.5 pr-2 pl-4">REF</th>
                           <th className="px-2 py-2.5">GUEST</th>
                           <th className="px-2 py-2.5">SOURCE</th>
                           <th className="px-2 py-2.5">ROOM</th>
                           <th className="px-2 py-2.5">DATES</th>
                           <th className="px-2 py-2.5 text-center">NIGHTS</th>
                           <th className="px-2 py-2.5">PAID</th>
                           <th className="py-2.5 pr-4 pl-2">STATUS</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs">
                        {visibleBookings.map((booking) => {
                           const isSelected = activeBooking?.ref === booking.ref;
                           const overrideStatus = bookingStatusMap[booking.ref];
                           const displayStatus =
                              overrideStatus === "checked-out"
                                 ? "Checked out"
                                 : overrideStatus === "no-show"
                                   ? "No-show"
                                   : booking.status;
                           const badgeClass =
                              overrideStatus === "no-show"
                                 ? "bg-rose-50 text-rose-700 ring-rose-200/80"
                                 : overrideStatus === "checked-out"
                                   ? "bg-slate-100 text-slate-700 ring-slate-200/80"
                                   : booking.statusTone === "amber"
                                     ? "bg-amber-50 text-amber-800 ring-amber-200/80"
                                     : "bg-emerald-50 text-emerald-700 ring-emerald-200/80";

                           return (
                              <tr
                                 key={booking.ref}
                                 onClick={() => setSelectedBookingRef(booking.ref)}
                                 className={
                                    isSelected
                                       ? "cursor-pointer bg-[#f3f6fc] transition-colors"
                                       : "cursor-pointer transition-colors hover:bg-slate-50/80"
                                 }
                              >
                                 <td className="py-3 pr-2 pl-4 font-mono text-[11px] font-medium text-slate-700 whitespace-nowrap">
                                    {booking.ref}
                                 </td>
                                 <td className="px-2 py-3 font-semibold text-slate-900 whitespace-nowrap">
                                    {booking.guest}
                                 </td>
                                 <td className="px-2 py-3 text-slate-600 whitespace-nowrap">
                                    {booking.source}
                                 </td>
                                 <td className="px-2 py-3 text-slate-700 whitespace-nowrap">
                                    {booking.room}
                                 </td>
                                 <td className="px-2 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                                    {booking.dates}
                                 </td>
                                 <td className="px-2 py-3 text-center text-slate-600 tabular-nums">
                                    {booking.nights}
                                 </td>
                                 <td className="px-2 py-3 text-slate-800 tabular-nums whitespace-nowrap">
                                    {booking.paid}
                                 </td>
                                 <td className="py-3 pr-4 pl-2 whitespace-nowrap">
                                    <span
                                       className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${badgeClass}`}
                                    >
                                       {displayStatus}
                                    </span>
                                 </td>
                              </tr>
                           );
                        })}
                     </tbody>
                  </table>
               </div>
            </div>

            {activeBooking && (
               <div className="self-start rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-4">
                  <div className="flex items-baseline justify-between gap-2">
                     <div className="font-mono text-sm font-bold text-slate-900">
                        {activeBooking.ref}
                     </div>
                     <div className="text-xs text-slate-400">Booking detail</div>
                  </div>

                  <div className="mt-2.5">
                     <div className="text-sm font-bold text-slate-900">
                        {activeBooking.guest}
                     </div>
                     <div className="mt-0.5 text-xs text-slate-500">
                        {activeBooking.phone} · {activeBooking.email}
                     </div>
                  </div>

                  <dl className="mt-4 divide-y divide-slate-100 text-xs">
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Room</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {activeBooking.room} · {activeBooking.roomNumber}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Stay</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {activeBooking.stayFull}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Guests</dt>
                        <dd className="font-semibold text-slate-900">
                           {activeBooking.guestsSummary}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Rate</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {activeBooking.rate}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Paid</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {activeBooking.paid}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Requests</dt>
                        <dd className="font-semibold text-slate-900">
                           {activeBooking.requests}
                        </dd>
                     </div>
                  </dl>

                  <div className="mt-4">
                     <div className="text-xs font-bold text-slate-900">Timeline</div>
                     <ul className="mt-2.5 space-y-2.5 text-xs">
                        {(activeBooking.timeline ?? []).map((entry, idx) => (
                           <li key={idx} className="grid grid-cols-[64px_1fr] gap-3">
                              <span className="text-[11px] leading-snug text-slate-400 tabular-nums">
                                 {entry.time}
                              </span>
                              <span className="font-medium leading-snug text-slate-800">
                                 {entry.text}
                              </span>
                           </li>
                        ))}
                     </ul>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                     <button
                        type="button"
                        disabled={bookingBusy}
                        onClick={() => handleBookingAction(activeBooking.ref, "checked-out")}
                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50"
                     >
                        Check out
                     </button>
                     <button
                        type="button"
                        disabled={bookingBusy}
                        onClick={() => handleBookingAction(activeBooking.ref, "no-show")}
                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50/60 px-3 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100/70 disabled:opacity-50"
                     >
                        Mark no-show
                     </button>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
}