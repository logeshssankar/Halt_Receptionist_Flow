import { useEffect, useRef, useState } from "react";
import { fetchCheckInBooking, isBackendConfigured, submitCheckIn } from "../api/frontDesk";
import { INITIAL_CHECKIN } from "../data/frontDeskData";

export default function CheckInView({ currentProperty, reloadToken, onCancel, onRefresh }) {
   const [checkInData, setCheckInData] = useState(INITIAL_CHECKIN);
   const [bookingInput, setBookingInput] = useState(INITIAL_CHECKIN.bookingRef);
   const [guestPhone, setGuestPhone] = useState(INITIAL_CHECKIN.phone);
   const [passportFileName, setPassportFileName] = useState("");
   const [visaFileName, setVisaFileName] = useState("");
   const [nationality, setNationality] = useState(INITIAL_CHECKIN.nationality);
   const [passportNumber, setPassportNumber] = useState(INITIAL_CHECKIN.passportNumber);
   const [visaType, setVisaType] = useState(INITIAL_CHECKIN.visaType);
   const [arrivedInIndia, setArrivedInIndia] = useState(INITIAL_CHECKIN.arrivedInIndia);
   const [selectedRoom, setSelectedRoom] = useState(INITIAL_CHECKIN.selectedRoom);
   const [submittingCheckIn, setSubmittingCheckIn] = useState(false);
   const [checkInMessage, setCheckInMessage] = useState(null);

   const passportInputRef = useRef(null);
   const visaInputRef = useRef(null);

   useEffect(() => {
      if (!isBackendConfigured()) return undefined;

      const controller = new AbortController();
      fetchCheckInBooking({
         bookingRef: bookingInput.trim() || INITIAL_CHECKIN.bookingRef,
         propertyId: currentProperty?.id,
         signal: controller.signal,
      })
         .then((data) => {
            if (!data) return;
            const merged = { ...INITIAL_CHECKIN, ...data };
            setCheckInData(merged);
            setGuestPhone(merged.phone);
            setNationality(merged.nationality);
            setPassportNumber(merged.passportNumber);
            setVisaType(merged.visaType);
            setArrivedInIndia(merged.arrivedInIndia);
            setSelectedRoom(merged.selectedRoom);
         })
         .catch((err) => {
            if (err.name !== "AbortError") {
               console.warn("Using sample check-in data:", err.message);
            }
         });

      return () => controller.abort();
   }, [currentProperty?.id, reloadToken]);

   const handleBookingLookup = async (e) => {
      e.preventDefault();
      const ref = bookingInput.trim() || INITIAL_CHECKIN.bookingRef;
      setCheckInMessage(null);

      if (!isBackendConfigured()) {
         setCheckInData((prev) => ({ ...prev, bookingRef: ref }));
         return;
      }

      setSubmittingCheckIn(true);
      try {
         const data = await fetchCheckInBooking({
            bookingRef: ref,
            propertyId: currentProperty?.id,
         });
         if (data) {
            const merged = { ...INITIAL_CHECKIN, ...data, bookingRef: data.bookingRef || ref };
            setCheckInData(merged);
            setGuestPhone(merged.phone);
            setNationality(merged.nationality);
            setPassportNumber(merged.passportNumber);
            setVisaType(merged.visaType);
            setArrivedInIndia(merged.arrivedInIndia);
            setSelectedRoom(merged.selectedRoom);
         }
      } catch (err) {
         setCheckInMessage(`Could not find booking ${ref}: ${err.message}`);
      } finally {
         setSubmittingCheckIn(false);
      }
   };

   const handleCheckInSubmit = async (statusAction) => {
      setSubmittingCheckIn(true);
      setCheckInMessage(null);

      const payload = {
         bookingRef: checkInData.bookingRef,
         phone: guestPhone,
         nationality,
         passportNumber,
         visaType,
         arrivedInIndia,
         roomNumber: selectedRoom,
         passportFileName: passportFileName || undefined,
         visaFileName: visaFileName || undefined,
         status: statusAction,
      };

      if (!isBackendConfigured()) {
         setSubmittingCheckIn(false);
         setCheckInMessage(
            statusAction === "completed"
               ? `Checked in ${checkInData.guestName} (${checkInData.bookingRef}) to Room ${selectedRoom}.`
               : statusAction === "draft"
                 ? `Saved check-in draft for ${checkInData.bookingRef}.`
                 : `Marked ${checkInData.bookingRef} as no-show.`
         );
         return;
      }

      try {
         await submitCheckIn(checkInData.lineId, payload);
         setCheckInMessage(
            statusAction === "completed"
               ? `Check-in completed for ${checkInData.bookingRef} (Room ${selectedRoom}).`
               : statusAction === "draft"
                 ? `Draft saved for ${checkInData.bookingRef}.`
                 : `Booking ${checkInData.bookingRef} marked as no-show.`
         );
         onRefresh?.();
      } catch (err) {
         setCheckInMessage(`Check-in update failed: ${err.message}`);
      } finally {
         setSubmittingCheckIn(false);
      }
   };

   const idScanned = Boolean(passportFileName || checkInData.checklist?.idScanned);
   const formCFiled = Boolean(nationality && passportNumber && visaType && arrivedInIndia);
   const roomAssigned = Boolean(selectedRoom);
   const depositTaken = Boolean(checkInData.checklist?.depositTaken);

   return (
      <div className="space-y-4">

         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Check-in
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Verify the guest, file Form C and hand over the key
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
               >
                  Cancel
               </button>
               <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
               >
                  Print registration
               </button>
            </div>
         </div>

         {checkInMessage && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {checkInMessage}
            </div>
         )}

         <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
  
            <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-8">
               <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">Guest check-in</h2>
                  <span className="font-mono text-[11px] text-slate-400">
                     POST /stays/{checkInData.lineId}/check-in
                  </span>
               </div>

               <form onSubmit={handleBookingLookup} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                     <label htmlFor="ci-booking" className="block text-xs font-medium text-slate-600">
                        Find booking
                     </label>
                     <input
                        id="ci-booking"
                        type="text"
                        value={bookingInput}
                        onChange={(e) => setBookingInput(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                     />
                  </div>

                  <div>
                     <label htmlFor="ci-phone" className="block text-xs font-medium text-slate-600">
                        Guest phone
                     </label>
                     <input
                        id="ci-phone"
                        type="text"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                     />
                  </div>
               </form>

               <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                     ref={passportInputRef}
                     type="file"
                     accept="image/*,.pdf"
                     className="sr-only"
                     onChange={(e) => setPassportFileName(e.target.files?.[0]?.name || "")}
                  />
                  <button
                     type="button"
                     onClick={() => passportInputRef.current?.click()}
                     className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#fafbfd] p-4 text-center transition-colors hover:border-slate-400 hover:bg-slate-50"
                  >
                     <svg className="size-5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect width="18" height="14" x="3" y="5" rx="2" />
                        <circle cx="8.5" cy="11" r="1.5" />
                        <path d="M6.5 15a2.5 2.5 0 0 1 4 0" />
                        <line x1="13.5" x2="17.5" y1="10" y2="10" />
                        <line x1="13.5" x2="17.5" y1="13" y2="13" />
                     </svg>
                     <span className="mt-2.5 text-xs font-semibold text-slate-800">
                        {passportFileName ? `Passport · ${passportFileName}` : "Passport · front"}
                     </span>
                     <span className="mt-0.5 text-[11px] text-slate-400">
                        Tap to scan or upload
                     </span>
                  </button>

                  <input
                     ref={visaInputRef}
                     type="file"
                     accept="image/*,.pdf"
                     className="sr-only"
                     onChange={(e) => setVisaFileName(e.target.files?.[0]?.name || "")}
                  />
                  <button
                     type="button"
                     onClick={() => visaInputRef.current?.click()}
                     className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#fafbfd] p-4 text-center transition-colors hover:border-slate-400 hover:bg-slate-50"
                  >
                     <svg className="size-5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect width="18" height="14" x="3" y="5" rx="2" />
                        <line x1="9" x2="15" y1="9.5" y2="9.5" />
                        <line x1="9" x2="15" y1="12.5" y2="12.5" />
                        <line x1="9" x2="13" y1="15.5" y2="15.5" />
                     </svg>
                     <span className="mt-2.5 text-xs font-semibold text-slate-800">
                        {visaFileName ? `Visa/ID · ${visaFileName}` : "Visa or ID · back"}
                     </span>
                     <span className="mt-0.5 text-[11px] text-slate-400">
                        Tap to scan or upload
                     </span>
                  </button>
               </div>

               <div className="mt-6">
                  <h3 className="text-sm font-bold text-slate-900">Foreign guest · Form C</h3>

                  <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                     <div>
                        <label htmlFor="ci-nationality" className="block text-xs font-medium text-slate-600">
                           Nationality
                        </label>
                        <input
                           id="ci-nationality"
                           type="text"
                           value={nationality}
                           onChange={(e) => setNationality(e.target.value)}
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label htmlFor="ci-passport" className="block text-xs font-medium text-slate-600">
                           Passport number
                        </label>
                        <input
                           id="ci-passport"
                           type="text"
                           value={passportNumber}
                           onChange={(e) => setPassportNumber(e.target.value)}
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label htmlFor="ci-visa" className="block text-xs font-medium text-slate-600">
                           Visa type
                        </label>
                        <input
                           id="ci-visa"
                           type="text"
                           value={visaType}
                           onChange={(e) => setVisaType(e.target.value)}
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>
                  </div>

                  <div className="mt-4">
                     <label htmlFor="ci-arrived" className="block text-xs font-medium text-slate-600">
                        Arrived in India
                     </label>
                     <input
                        id="ci-arrived"
                        type="text"
                        value={arrivedInIndia}
                        onChange={(e) => setArrivedInIndia(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                     />
                  </div>
               </div>

               <div className="mt-6">
                  <h3 className="text-sm font-bold text-slate-900">Assign room</h3>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                     {checkInData.rooms.map((room) => {
                        const isSelected = selectedRoom === room.number;
                        return (
                           <button
                              key={room.number}
                              type="button"
                              onClick={() => setSelectedRoom(room.number)}
                              className={
                                 isSelected
                                    ? "cursor-pointer rounded-xl border border-[#f48a20] bg-[#fffaf3] px-3 py-2.5 text-left ring-1 ring-[#f48a20]/40"
                                    : "cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition-colors hover:border-slate-300 hover:bg-slate-50"
                              }
                           >
                              <div className="text-sm font-bold text-slate-900 tabular-nums">
                                 {room.number}
                              </div>
                              <div
                                 className={
                                    room.fault
                                       ? "mt-0.5 truncate text-[11px] font-medium text-rose-600"
                                       : "mt-0.5 truncate text-[11px] text-slate-500"
                                 }
                              >
                                 {room.label}
                              </div>
                           </button>
                        );
                     })}
                  </div>
               </div>

               <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                  <button
                     type="button"
                     disabled={submittingCheckIn}
                     onClick={() => handleCheckInSubmit("no-show")}
                     className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 px-4 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100/70 disabled:opacity-50"
                  >
                     Mark no-show
                  </button>

                  <button
                     type="button"
                     disabled={submittingCheckIn}
                     onClick={() => handleCheckInSubmit("draft")}
                     className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                     Save and finish later
                  </button>

                  <button
                     type="button"
                     disabled={submittingCheckIn}
                     onClick={() => handleCheckInSubmit("completed")}
                     className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-[#f48a20] px-5 text-xs font-bold text-[#081c42] shadow-2xs transition-colors hover:bg-[#e57d14] disabled:opacity-50"
                  >
                     Complete check-in
                  </button>
               </div>
            </div>

            <div className="space-y-4 xl:col-span-4">
               <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  <div className="flex items-start justify-between gap-2">
                     <div>
                        <div className="text-sm font-bold text-slate-900">
                           {checkInData.bookingRef}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                           {checkInData.guestName} · {checkInData.adults} adults
                        </div>
                     </div>
                     <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {checkInData.paymentStatus}
                     </span>
                  </div>

                  <dl className="mt-4 divide-y divide-slate-100 text-xs">
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-500">Room type</dt>
                        <dd className="font-semibold text-slate-900">{checkInData.roomType}</dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-500">Stay</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {checkInData.staySummary}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-500">Total paid</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {checkInData.totalPaid}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-500">Balance</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {checkInData.balance}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-500">Deposit</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {checkInData.deposit}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between pt-2.5">
                        <dt className="text-slate-500">Bundle</dt>
                        <dd className="font-semibold text-slate-900">{checkInData.bundle}</dd>
                     </div>
                  </dl>
               </div>

               <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  <h2 className="text-sm font-bold text-slate-900">Before you finish</h2>

                  <ul className="mt-4 space-y-3 text-xs">
                     <li className="flex items-center gap-2.5">
                        <span
                           aria-hidden="true"
                           className={`size-2.5 shrink-0 rounded-full ${
                              idScanned ? "bg-emerald-500" : "bg-slate-300"
                           }`}
                        />
                        <span className="font-medium text-slate-700">ID scanned</span>
                     </li>
                     <li className="flex items-center gap-2.5">
                        <span
                           aria-hidden="true"
                           className={`size-2.5 shrink-0 rounded-full ${
                              formCFiled ? "bg-[#f48a20]" : "bg-slate-300"
                           }`}
                        />
                        <span className="font-medium text-slate-700">Form C filed</span>
                     </li>
                     <li className="flex items-center gap-2.5">
                        <span
                           aria-hidden="true"
                           className={`size-2.5 shrink-0 rounded-full ${
                              roomAssigned ? "bg-emerald-500" : "bg-slate-300"
                           }`}
                        />
                        <span className="font-medium text-slate-700">Room assigned</span>
                     </li>
                     <li className="flex items-center gap-2.5">
                        <span
                           aria-hidden="true"
                           className={`size-2.5 shrink-0 rounded-full ${
                              depositTaken ? "bg-emerald-500" : "bg-slate-300"
                           }`}
                        />
                        <span className="font-medium text-slate-700">Deposit taken</span>
                     </li>
                  </ul>
               </div>
            </div>
         </div>
      </div>
   );
}