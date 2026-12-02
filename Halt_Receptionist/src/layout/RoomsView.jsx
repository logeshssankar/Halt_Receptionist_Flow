import { useEffect, useState } from "react";
import { fetchRoomBoard, isBackendConfigured, updateRoomAction } from "../api/frontDesk";
import { INITIAL_ROOM_BOARD, ROOM_STATE_META } from "../data/roomsData";

export default function RoomsView({ currentProperty, search, reloadToken, onRefresh }) {
   const [roomBoard, setRoomBoard] = useState(INITIAL_ROOM_BOARD);
   const [selectedRoomNumber, setSelectedRoomNumber] = useState("204");
   const [roomMessage, setRoomMessage] = useState(null);
   const [roomActionBusy, setRoomActionBusy] = useState(false);

   useEffect(() => {
      if (!isBackendConfigured()) return undefined;

      const controller = new AbortController();
      fetchRoomBoard({
         listingId: currentProperty?.id ?? INITIAL_ROOM_BOARD.listingId,
         query: search,
         signal: controller.signal,
      })
         .then((data) => {
            if (data) {
               setRoomBoard({ ...INITIAL_ROOM_BOARD, ...data });
            }
         })
         .catch((err) => {
            if (err.name !== "AbortError") {
               console.warn("Using sample room board:", err.message);
            }
         });

      return () => controller.abort();
   }, [currentProperty?.id, search, reloadToken]);

   const q = search.trim().toLowerCase();
   const allRooms = roomBoard.floors.flatMap((floor) => floor.rooms);
   const activeRoomDetail =
      allRooms.find((r) => r.number === selectedRoomNumber) ??
      allRooms.find((r) => r.number === "204") ??
      allRooms[0];

   const handleRoomAction = async (actionType) => {
      if (!activeRoomDetail) return;
      setRoomMessage(null);

      const targetRoom = activeRoomDetail.reassignTargetRoom || "206";
      const labelByAction = {
         move: `Arrival moved from Room ${activeRoomDetail.number} to Room ${targetRoom}.`,
         "mark-fixed": `Room ${activeRoomDetail.number} marked as fixed and available.`,
         "block-dates": `Additional dates blocked for Room ${activeRoomDetail.number}.`,
         "housekeeping-list": "Opened housekeeping room status list.",
         "block-room": "Select a room or submit block request for maintenance.",
      };

      if (!isBackendConfigured()) {
         if (actionType === "mark-fixed") {
            setRoomBoard((prev) => ({
               ...prev,
               kpis: {
                  ...prev.kpis,
                  outOfService: {
                     ...prev.kpis.outOfService,
                     count: Math.max(0, prev.kpis.outOfService.count - 1),
                  },
               },
               floors: prev.floors.map((floor) => ({
                  ...floor,
                  rooms: floor.rooms.map((rm) =>
                     rm.number === activeRoomDetail.number
                        ? { ...rm, status: "vacant-clean", alertBanner: undefined }
                        : rm
                  ),
               })),
            }));
         }
         setRoomMessage(labelByAction[actionType] ?? `Updated Room ${activeRoomDetail.number}.`);
         return;
      }

      setRoomActionBusy(true);
      try {
         await updateRoomAction(
            currentProperty?.id ?? roomBoard.listingId,
            activeRoomDetail.number,
            actionType,
            { targetRoom }
         );
         setRoomMessage(labelByAction[actionType] ?? `Updated Room ${activeRoomDetail.number}.`);
         onRefresh?.();
      } catch (err) {
         setRoomMessage(`Room action failed: ${err.message}`);
      } finally {
         setRoomActionBusy(false);
      }
   };

   return (
      <div className="space-y-4">

         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Room board
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Live status of every room, updated by housekeeping and check-ins
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={() => handleRoomAction("housekeeping-list")}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
               >
                  Housekeeping list
               </button>
               <button
                  type="button"
                  onClick={() => handleRoomAction("block-room")}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-3.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473]"
               >
                  Block a room
               </button>
            </div>
         </div>

         {roomMessage && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {roomMessage}
            </div>
         )}

         <section aria-label="Room status metrics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  VACANT CLEAN
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {roomBoard.kpis.vacantClean.count}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {roomBoard.kpis.vacantClean.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  OCCUPIED
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {roomBoard.kpis.occupied.count}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {roomBoard.kpis.occupied.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  DIRTY
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {roomBoard.kpis.dirty.count}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {roomBoard.kpis.dirty.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  OUT OF SERVICE
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {roomBoard.kpis.outOfService.count}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {roomBoard.kpis.outOfService.subtext}
               </div>
            </div>
         </section>

         <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5 xl:col-span-8">
               <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">Room board</h2>
                  <span className="font-mono text-[11px] text-slate-400">
                     GET /listings/{roomBoard.listingId}/calendar
                  </span>
               </div>

               <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-slate-100 pb-3.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                     <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                     Vacant clean
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                     <span className="size-2 rounded-full bg-blue-600" aria-hidden="true" />
                     Occupied
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                     <span className="size-2 rounded-full bg-[#f48a20]" aria-hidden="true" />
                     Arriving
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                     <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
                     Departing
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                     <span className="size-2 rounded-full bg-rose-500" aria-hidden="true" />
                     Dirty
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                     <span className="size-2 rounded-full bg-blue-700" aria-hidden="true" />
                     Out of service
                  </span>
               </div>

               <div className="mt-4 space-y-5">
                  {roomBoard.floors.map((floor) => {
                     const visibleRooms = q
                        ? floor.rooms.filter(
                             (r) =>
                                r.number.toLowerCase().includes(q) ||
                                r.type.toLowerCase().includes(q) ||
                                r.status.toLowerCase().includes(q)
                          )
                        : floor.rooms;

                     if (visibleRooms.length === 0) return null;

                     return (
                        <div key={floor.name}>
                           <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                              {floor.name}
                           </div>

                           <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
                              {visibleRooms.map((room) => {
                                 const meta = ROOM_STATE_META[room.status] ?? ROOM_STATE_META.occupied;
                                 const isSelected = activeRoomDetail?.number === room.number;
                                 return (
                                    <button
                                       key={room.number}
                                       type="button"
                                       onClick={() => setSelectedRoomNumber(room.number)}
                                       className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                                          meta.card
                                       } ${
                                          isSelected
                                             ? "ring-2 ring-[#081c42] ring-offset-1"
                                             : "hover:border-slate-300"
                                       }`}
                                    >
                                       <div className="flex items-center justify-between gap-1.5">
                                          <span className="text-sm font-bold text-slate-900 tabular-nums">
                                             {room.number}
                                          </span>
                                          <span
                                             aria-hidden="true"
                                             className={`size-2 shrink-0 rounded-full ${meta.dot}`}
                                          />
                                       </div>
                                       <div className="mt-1 truncate text-[11px] font-medium text-slate-600">
                                          {room.type}
                                       </div>
                                       <div className={`mt-0.5 truncate text-[11px] ${meta.text}`}>
                                          {meta.label}
                                       </div>
                                    </button>
                                 );
                              })}
                           </div>
                        </div>
                     );
                  })}
               </div>
            </div>

            {activeRoomDetail && (
               <div className="self-start rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-4">
                  <div className="flex items-baseline justify-between gap-2">
                     <h2 className="text-base font-bold text-slate-900 tabular-nums">
                        Room {activeRoomDetail.number}
                     </h2>
                     <span className="text-xs text-slate-400">
                        {activeRoomDetail.type} · {activeRoomDetail.floorLabel}
                     </span>
                  </div>

                  {activeRoomDetail.alertBanner && (
                     <div className="mt-3.5 rounded-lg border border-rose-200/80 bg-rose-50/80 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                        {activeRoomDetail.alertBanner}
                     </div>
                  )}

                  <dl className="mt-4 divide-y divide-slate-100 text-xs">
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Last guest</dt>
                        <dd className="font-semibold text-slate-900">
                           {activeRoomDetail.lastGuest ?? "None today"}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Next arrival</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {activeRoomDetail.nextArrival ?? "Unassigned"}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Housekeeping</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {activeRoomDetail.housekeeping ??
                              (ROOM_STATE_META[activeRoomDetail.status]?.label ?? "Scheduled")}
                        </dd>
                     </div>
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Blocked until</dt>
                        <dd className="font-semibold text-slate-900">
                           {activeRoomDetail.blockedUntil ?? "Not blocked"}
                        </dd>
                     </div>
                  </dl>

                  <div className="mt-4 space-y-2.5">
                     <button
                        type="button"
                        disabled={roomActionBusy}
                        onClick={() => handleRoomAction("move")}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] disabled:opacity-50"
                     >
                        Move arrival to {activeRoomDetail.reassignTargetRoom || "206"}
                     </button>

                     <button
                        type="button"
                        disabled={roomActionBusy}
                        onClick={() => handleRoomAction("mark-fixed")}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50"
                     >
                        Mark as fixed
                     </button>

                     <button
                        type="button"
                        disabled={roomActionBusy}
                        onClick={() => handleRoomAction("block-dates")}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50"
                     >
                        Block more dates
                     </button>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
}