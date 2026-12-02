import { useEffect, useRef, useState } from "react";
import { fetchFrontDeskToday, fetchProperties, isBackendConfigured } from "./api/frontDesk";
import Sidebar from "./layout/Sidebar";
import TopBar from "./layout/TopBar";
import TodayView from "./layout/TodayView";
import CheckInView from "./layout/CheckInView";
import RoomsView from "./layout/RoomsView";
import BookingsView from "./layout/BookingsView";
import { INITIAL_DASHBOARD, INITIAL_PROPERTIES } from "./data/frontDeskData";

export default function App() {
   const [open, setOpen] = useState(false);
   const [properties, setProperties] = useState(INITIAL_PROPERTIES);
   const [propertyIndex, setPropertyIndex] = useState(0);
   const [activeNav, setActiveNav] = useState("today");
   const [search, setSearch] = useState("");

   const [dashboard, setDashboard] = useState(INITIAL_DASHBOARD);
   const [loading, setLoading] = useState(false);
   const [apiNotice, setApiNotice] = useState(null);
   const [reloadToken, setReloadToken] = useState(0);

   const toggleRef = useRef(null);
   const closeRef = useRef(null);
   const opened = useRef(false);

   useEffect(() => {
      document.documentElement.classList.toggle("overflow-hidden", open);
      if (open) closeRef.current?.focus();
      else if (opened.current) toggleRef.current?.focus();
      opened.current = open || opened.current;
      if (!open) return undefined;

      const wide = window.matchMedia("(min-width: 64rem)");
      const onWide = () => {
         if (wide.matches) setOpen(false);
      };
      wide.addEventListener("change", onWide);
      return () => {
         wide.removeEventListener("change", onWide);
         document.documentElement.classList.remove("overflow-hidden");
      };
   }, [open]);

   const currentProperty = properties[propertyIndex] ?? INITIAL_PROPERTIES[0];

   useEffect(() => {
      if (!isBackendConfigured()) return undefined;

      const controller = new AbortController();
      fetchProperties(controller.signal)
         .then((data) => {
            if (Array.isArray(data) && data.length > 0) {
               setProperties(data);
               setPropertyIndex(0);
            }
         })
         .catch((err) => {
            if (err.name !== "AbortError") {
               setApiNotice("Backend unreachable — showing static sample data.");
            }
         });

      return () => controller.abort();
   }, [reloadToken]);

   useEffect(() => {
      if (!isBackendConfigured()) {
         setDashboard(INITIAL_DASHBOARD);
         setLoading(false);
         return undefined;
      }

      const controller = new AbortController();
      const timer = setTimeout(() => {
         setLoading(true);
         setApiNotice(null);

         fetchFrontDeskToday({
            propertyId: currentProperty?.id,
            query: search,
            signal: controller.signal,
         })
            .then((data) => {
               if (data) {
                  setDashboard({
                     ...INITIAL_DASHBOARD,
                     ...data,
                     isSampleData: data.isSampleData ?? false,
                  });
               }
               setLoading(false);
            })
            .catch((err) => {
               if (err.name === "AbortError") return;
               setDashboard(INITIAL_DASHBOARD);
               setApiNotice("Backend unreachable — showing static sample data.");
               setLoading(false);
            });
      }, search ? 250 : 0);

      return () => {
         clearTimeout(timer);
         controller.abort();
      };
   }, [currentProperty?.id, search, reloadToken]);

   return (
      <div id="sb-app" className="flex min-h-dvh bg-[#f5f7fb] text-slate-900">
         <Sidebar
            open={open}
            setOpen={setOpen}
            closeRef={closeRef}
            properties={properties}
            propertyIndex={propertyIndex}
            setPropertyIndex={setPropertyIndex}
            activeNav={activeNav}
            setActiveNav={setActiveNav}
            onSelectNav={setActiveNav}
            onSelectProperty={setPropertyIndex}
         />

         <main className="flex min-w-0 flex-1 flex-col bg-[#f5f7fb]">
            <TopBar
               toggleRef={toggleRef}
               setOpen={setOpen}
               search={search}
               setSearch={setSearch}
               loading={loading}
               clockLabel={dashboard.clockLabel}
               isSampleData={dashboard.isSampleData}
               apiNotice={apiNotice}
               onRetry={() => setReloadToken((n) => n + 1)}
            />

            <div className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
               {activeNav === "check-in" && (
                  <CheckInView
                     currentProperty={currentProperty}
                     reloadToken={reloadToken}
                     onCancel={() => setActiveNav("today")}
                     onRefresh={() => setReloadToken((n) => n + 1)}
                  />
               )}

               {activeNav === "rooms" && (
                  <RoomsView
                     currentProperty={currentProperty}
                     search={search}
                     reloadToken={reloadToken}
                     onRefresh={() => setReloadToken((n) => n + 1)}
                  />
               )}

               {activeNav === "bookings" && (
                  <BookingsView
                     currentProperty={currentProperty}
                     search={search}
                     reloadToken={reloadToken}
                     onNavigate={setActiveNav}
                     onRefresh={() => setReloadToken((n) => n + 1)}
                  />
               )}

               {activeNav === "today" && (
                  <TodayView
                     dashboard={dashboard}
                     search={search}
                     onNavigate={setActiveNav}
                     onRefresh={() => setReloadToken((n) => n + 1)}
                     onNotice={setApiNotice}
                  />
               )}
            </div>
         </main>
      </div>
   );
}