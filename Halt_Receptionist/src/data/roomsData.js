export const ROOM_STATE_META = {
   "vacant-clean": {
      label: "Vacant clean",
      dot: "bg-emerald-500",
      card: "border-emerald-200/80 bg-[#f6fcf9]",
      text: "text-emerald-700",
   },
   occupied: {
      label: "Occupied",
      dot: "bg-blue-600",
      card: "border-slate-200/90 bg-white",
      text: "text-slate-600",
   },
   arriving: {
      label: "Arriving",
      dot: "bg-[#f48a20]",
      card: "border-amber-200/80 bg-[#fffcf7]",
      text: "text-amber-700",
   },
   departing: {
      label: "Departing",
      dot: "bg-amber-500",
      card: "border-amber-200/80 bg-[#fffcf7]",
      text: "text-amber-700",
   },
   dirty: {
      label: "Dirty",
      dot: "bg-rose-500",
      card: "border-rose-200/80 bg-[#fff9f9]",
      text: "text-rose-600",
   },
   "out-of-service": {
      label: "Out of service",
      dot: "bg-blue-700",
      card: "border-blue-300 bg-white",
      text: "text-slate-600",
   },
};

export const INITIAL_ROOM_BOARD = {
   listingId: ":id",
   kpis: {
      vacantClean: { count: 6, subtext: "ready to sell" },
      occupied: { count: 23, subtext: "7 leaving today" },
      dirty: { count: 7, subtext: "3 needed by 15:00" },
      outOfService: { count: 1, subtext: "room 204" },
   },
   floors: [
      {
         name: "GROUND FLOOR",
         rooms: [
            { number: "101", type: "Standard", floorLabel: "Ground floor", status: "occupied" },
            { number: "102", type: "Standard", floorLabel: "Ground floor", status: "vacant-clean" },
            { number: "103", type: "Standard", floorLabel: "Ground floor", status: "departing" },
            { number: "104", type: "Standard", floorLabel: "Ground floor", status: "occupied" },
            { number: "105", type: "Deluxe", floorLabel: "Ground floor", status: "arriving" },
            { number: "106", type: "Deluxe", floorLabel: "Ground floor", status: "dirty" },
            { number: "107", type: "Deluxe", floorLabel: "Ground floor", status: "occupied" },
            { number: "108", type: "Deluxe", floorLabel: "Ground floor", status: "dirty" },
         ],
      },
      {
         name: "FIRST FLOOR",
         rooms: [
            { number: "201", type: "Standard", floorLabel: "1st floor", status: "occupied" },
            { number: "202", type: "Standard", floorLabel: "1st floor", status: "occupied" },
            { number: "203", type: "Standard", floorLabel: "1st floor", status: "vacant-clean" },
            {
               number: "204",
               type: "Deluxe",
               floorLabel: "2nd floor",
               status: "out-of-service",
               alertBanner: "Out of service · air conditioning",
               lastGuest: "Ritu Menon · out 11:00",
               nextArrival: "HT-0428 · 15:00",
               housekeeping: "Done 11:40",
               blockedUntil: "Fri 27 Nov",
               reassignTargetRoom: "206",
            },
            { number: "205", type: "Deluxe", floorLabel: "1st floor", status: "departing" },
            { number: "206", type: "Deluxe", floorLabel: "1st floor", status: "arriving" },
            { number: "207", type: "Deluxe", floorLabel: "1st floor", status: "occupied" },
            { number: "208", type: "Deluxe", floorLabel: "1st floor", status: "vacant-clean" },
         ],
      },
      {
         name: "SECOND FLOOR",
         rooms: [
            { number: "301", type: "Suite", floorLabel: "2nd floor", status: "occupied" },
            { number: "302", type: "Suite", floorLabel: "2nd floor", status: "occupied" },
            { number: "303", type: "Suite", floorLabel: "2nd floor", status: "dirty" },
            { number: "304", type: "Suite", floorLabel: "2nd floor", status: "vacant-clean" },
            { number: "305", type: "Heritage", floorLabel: "2nd floor", status: "arriving" },
            { number: "306", type: "Heritage", floorLabel: "2nd floor", status: "departing" },
            { number: "307", type: "Heritage", floorLabel: "2nd floor", status: "occupied" },
            { number: "308", type: "Heritage", floorLabel: "2nd floor", status: "vacant-clean" },
         ],
      },
   ],
};