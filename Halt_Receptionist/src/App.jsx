import { useEffect, useRef, useState } from "react";
import {
   acceptFrontDeskInvite,
   fetchFrontDeskToday,
   fetchProperties,
   isBackendConfigured,
   loginUser,
   updateFrontDeskSettings,
} from "./api/frontDesk";
import Sidebar from "./layout/Sidebar";
import TopBar from "./layout/TopBar";
import TodayView from "./layout/TodayView";
import CheckInView from "./layout/CheckInView";
import RoomsView from "./layout/RoomsView";
import BookingsView from "./layout/BookingsView";
import ReceptionistSettingsView from "./layout/ReceptionistSettingsView";
import LoginPage from "./Pages/LoginPage";
import RegisterPage from "./Pages/RegisterPage";
import ForgotPassword from "./PasswordRecovery/ForgotPassword";
import ResetPasswordPage from "./PasswordRecovery/ResetPasswordPage";
import PasswordUpdatedPage from "./PasswordRecovery/PasswordUpdatedPage";
import { INITIAL_DASHBOARD, INITIAL_PROPERTIES } from "./data/frontDeskData";
import { INITIAL_RECEPTIONIST_SETTINGS } from "./data/receptionistSettingsData";

export default function App() {
   const inviteParam =
      typeof window !== "undefined"
         ? new URLSearchParams(window.location.search).get("invite")
         : null;

   const [session, setSession] = useState(null);
   const [authPage, setAuthPage] = useState(
      inviteParam ? "front-desk-invite" : "login"
   );

   // Logout handler
   const handleLogout = () => {
   setSession(null);
   setAuthPage("login");
   setSearch("");
   setOpen(false);
};

   // Forgot & Reset Password state
   const [resetIdentifier, setResetIdentifier] = useState("");
   const [resetLoading, setResetLoading] = useState(false);
   const [resetError, setResetError] = useState("");

   // Front Desk Dashboard state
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

   const currentProperty = properties[propertyIndex] ?? INITIAL_PROPERTIES[0];

   // Open Forgot Password from LoginPage
   const handleForgotPassword = ({ identifier }) => {
      setResetIdentifier(identifier || "");
      setResetError("");
      setAuthPage("forgot");
   };

   // Submit Forgot Password request -> ResetPasswordPage
   const handleForgotSubmit = async (identifier, setSuccessMsg) => {
      setResetLoading(true);
      setResetError("");
      setResetIdentifier(identifier || "");

      try {
         // Connect your forgot-password API call here if needed.
         setSuccessMsg(
            "Reset link verified. Continue to create a new password."
         );
         setAuthPage("reset-password");
      } catch (error) {
         setResetError(error?.message || "Unable to process your request.");
      } finally {
         setResetLoading(false);
      }
   };

   // Create New Password -> PasswordUpdatedPage
   const handleCreateNewPassword = async ({ identifier, password }) => {
      // Connect your reset-password API endpoint here if needed.
      console.log("Password reset for:", identifier, password);
      setAuthPage("password-updated");
   };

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

   useEffect(() => {
      if (!session || !isBackendConfigured()) return undefined;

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
   }, [session, reloadToken]);

   useEffect(() => {
      if (!session) return undefined;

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
   }, [session, currentProperty?.id, search, reloadToken]);

   // ===================================
   // AUTHENTICATION PAGES
   // ===================================

   if (!session) {
      if (authPage === "front-desk-invite") {
         return (
            <RegisterPage
               inviteToken={inviteParam || ""}
               onBackToLogin={() => setAuthPage("login")}
               onAcceptInvite={async (invitePayload) => {
                  const authSession = isBackendConfigured()
                     ? await acceptFrontDeskInvite(invitePayload)
                     : invitePayload;

                  setSession(authSession);
                  setAuthPage("login");
                  setActiveNav("today");
                  setSearch("");
               }}
            />
         );
      }

      if (authPage === "forgot") {
         return (
            <ForgotPassword
               initialIdentifier={resetIdentifier}
               onBack={() => {
                  setAuthPage("login");
                  setResetError("");
               }}
               onSubmit={handleForgotSubmit}
               onOpenResetPassword={() => setAuthPage("reset-password")}
               loading={resetLoading}
               error={resetError}
            />
         );
      }

      if (authPage === "reset-password") {
         return (
            <ResetPasswordPage
               identifier={resetIdentifier}
               onResetPassword={handleCreateNewPassword}
               onBackToLogin={() => {
                  setAuthPage("login");
                  setResetError("");
               }}
            />
         );
      }

      if (authPage === "password-updated") {
         return (
            <PasswordUpdatedPage
               onGoToLogin={() => {
                  setAuthPage("login");
                  setResetError("");
               }}
               onSecureAccount={() => {
                  setAuthPage("login");
                  setResetError("");
               }}
            />
         );
      }

      return (
         <LoginPage
            onLogin={async (credentials) => {
               const authSession = isBackendConfigured()
                  ? await loginUser(credentials)
                  : credentials;
               setSession(authSession);
               setAuthPage("login");
               setActiveNav("today");
               setSearch("");
            }}
            onForgotPassword={handleForgotPassword}
            onOpenFrontDeskInvite={() => setAuthPage("front-desk-invite")}
         />
      );
   }

   // ===================================
   // FRONT DESK DASHBOARD
   // ===================================

   return (
      <div id="sb-app" className="flex min-h-dvh bg-[#f5f7fb] text-slate-900">
         <Sidebar
            open={open}
            setOpen={setOpen}
            closeRef={closeRef}
            properties={properties}
            propertyIndex={propertyIndex}
            setPropertyIndex={setPropertyIndex}
            onSelectProperty={setPropertyIndex}
            activeNav={activeNav}
            onLogout={handleLogout}
            setActiveNav={setActiveNav}
            onSelectNav={setActiveNav}
         />

         <main className="flex min-w-0 flex-1 flex-col bg-[#f5f7fb]">
            <TopBar
               toggleRef={toggleRef}
               open={open}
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

               {activeNav === "settings" && (
                  <ReceptionistSettingsView
                     currentProperty={currentProperty}
                     initialSettings={INITIAL_RECEPTIONIST_SETTINGS}
                     onSaveSettings={
                        isBackendConfigured()
                           ? (payload) =>
                                updateFrontDeskSettings({
                                   propertyId: currentProperty.id,
                                   payload,
                                })
                           : undefined
                     }
                  />
               )}
            </div>
         </main>
      </div>
   );
}