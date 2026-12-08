import { useState } from "react";
import { INITIAL_RECEPTIONIST_SETTINGS } from "../data/receptionistSettingsData";

export default function ReceptionistSettingsView({
   currentProperty,
   initialSettings = INITIAL_RECEPTIONIST_SETTINGS,
   onSaveSettings,
}) {
   const [deskProfile, setDeskProfile] = useState(initialSettings.deskProfile);
   const [checkInPreferences, setCheckInPreferences] = useState(
      initialSettings.checkInPreferences
   );
   const [billingAndReceipts, setBillingAndReceipts] = useState(
      initialSettings.billingAndReceipts
   );
   const [deskAlerts, setDeskAlerts] = useState(initialSettings.deskAlerts);
   const [saving, setSaving] = useState(false);
   const [notice, setNotice] = useState(null);

   const toggleAlert = (id) => {
      setDeskAlerts((prev) =>
         prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
      );
   };

   const handleReset = () => {
      setDeskProfile(initialSettings.deskProfile);
      setCheckInPreferences(initialSettings.checkInPreferences);
      setBillingAndReceipts(initialSettings.billingAndReceipts);
      setDeskAlerts(initialSettings.deskAlerts);
      setNotice("Reverted unsaved front desk changes.");
   };

   const handleSaveAll = async (e) => {
      e.preventDefault();
      setSaving(true);
      setNotice(null);

      const payload = {
         deskProfile,
         checkInPreferences,
         billingAndReceipts,
         deskAlerts,
      };

      try {
         if (onSaveSettings) {
            await onSaveSettings(payload);
         }
         setNotice(
            `Saved front desk preferences for ${deskProfile.staffName} (${currentProperty?.name ?? "Property"}).`
         );
      } catch (err) {
         setNotice(err?.message || "Unable to save front desk settings.");
      } finally {
         setSaving(false);
      }
   };

   return (
      <form onSubmit={handleSaveAll} className="space-y-4">
         
         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Settings
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Front desk terminal, check-in verification, receipts and shift alerts
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  Reset
               </button>
               <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
               >
                  {saving ? "Saving..." : "Save changes"}
               </button>
            </div>
         </div>

         {notice && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {notice}
            </div>
         )}

         <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
   
            <div className="space-y-4 xl:col-span-7">
               <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  <div className="flex items-baseline justify-between gap-2">
                     <h2 className="text-sm font-bold text-slate-900">
                        Receptionist &amp; desk terminal
                     </h2>
                     <span className="font-mono text-[11px] text-slate-400">
                        PUT /front-desk/settings
                     </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                     <div>
                        <label
                           htmlFor="rec-staff-name"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Staff name
                        </label>
                        <input
                           id="rec-staff-name"
                           type="text"
                           value={deskProfile.staffName}
                           onChange={(e) =>
                              setDeskProfile((prev) => ({ ...prev, staffName: e.target.value }))
                           }
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="rec-role"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Role &amp; access
                        </label>
                        <input
                           id="rec-role"
                           type="text"
                           readOnly
                           value={`${deskProfile.role} · Check-in only`}
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-[#f8fafc] px-3 text-xs font-semibold text-slate-600 focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="rec-terminal"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Assigned desk terminal
                        </label>

                         <input
                           id="rec-terminal"
                           type="text"
                           value={deskProfile.deskTerminal}
                           onChange={(e) =>
                              setDeskProfile((prev) => ({ ...prev, staffEmail: e.target.value }))
                           }
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        />
                        {/* <select
                           id="rec-terminal"
                           value={deskProfile.deskTerminal}
                           onChange={(e) =>
                              setDeskProfile((prev) => ({
                                 ...prev,
                                 deskTerminal: e.target.value,
                              }))
                           }
                           className="mt-1.5 h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        >
                           <option value="Reception Desk · Terminal 01">
                              Reception Desk · Terminal 01
                           </option>
                           <option value="Lobby Express · Terminal 02">
                              Lobby Express · Terminal 02
                           </option>
                           <option value="Night Audit · Terminal 03">
                              Night Audit · Terminal 03
                           </option>
                        </select> */}
                     </div>

                     <div>
                        <label
                           htmlFor="rec-shift"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Active shift
                        </label>
                        <select
                           id="rec-shift"
                           value={deskProfile.shiftWindow}
                           onChange={(e) =>
                              setDeskProfile((prev) => ({
                                 ...prev,
                                 shiftWindow: e.target.value,
                              }))
                           }
                           className="mt-1.5 h-10 w-full  cursor-not-allowed pointer-events-none opacity-50 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 text-wrap focus:border-[#081c42] focus:outline-hidden"
                        >
                           <option value="Morning Shift (07:00 – 15:30)">
                              Morning Shift (07:00 – 15:30) set by owner <span>Locked</span>
                           </option>
                           <option value="Evening Shift (15:00 – 23:30)">
                              Evening Shift (15:00 – 23:30)
                           </option>
                           <option value="Night Shift (23:00 – 07:30)">
                              Night Shift (23:00 – 07:30)
                           </option>
                        </select>
                     </div>

                     <div>
                        <label
                           htmlFor="rec-email"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Sign-in email
                        </label>
                        <input
                           id="rec-email"
                           type="email"
                           value={deskProfile.staffEmail}
                           onChange={(e) =>
                              setDeskProfile((prev) => ({ ...prev, staffEmail: e.target.value }))
                           }
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="rec-ext"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Language
                        </label>
                        <input
                           id="rec-ext"
                           type="text"
                           value={deskProfile.extensionNumber}
                        //    onChange={(e) =>
                        //       setDeskProfile((prev) => ({
                        //          ...prev,
                        //          extensionNumber: e.target.value,
                        //       }))
                        //    }
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>
                  </div>
               </section>

             
               <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  {/* <div className="flex items-baseline justify-between gap-2">
                     <h2 className="text-sm font-bold text-slate-900">
                        Check-in &amp; ID verification
                     </h2>
                     <span className="text-xs text-slate-400">Front-desk workflow</span>
                  </div> */}

                  {/* <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                     <div>
                        <label
                           htmlFor="rec-default-id"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Default ID type
                        </label>
                        <select
                           id="rec-default-id"
                           value={checkInPreferences.defaultIdDocument}
                           onChange={(e) =>
                              setCheckInPreferences((prev) => ({
                                 ...prev,
                                 defaultIdDocument: e.target.value,
                              }))
                           }
                           className="mt-1.5 h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        >
                           <option value="Aadhaar / Passport">Aadhaar / Passport</option>
                           <option value="Aadhaar Card">Aadhaar Card</option>
                           <option value="Passport">Passport</option>
                           <option value="Driving Licence">Driving Licence</option>
                        </select>
                     </div>

                     <div>
                        <label
                           htmlFor="rec-early-grace"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Early check-in grace (mins)
                        </label>
                        <input
                           id="rec-early-grace"
                           type="number"
                           min="0"
                           step="15"
                           value={checkInPreferences.earlyCheckInGraceMins}
                           onChange={(e) =>
                              setCheckInPreferences((prev) => ({
                                 ...prev,
                                 earlyCheckInGraceMins: e.target.value,
                              }))
                           }
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="rec-late-grace"
                           className="block text-xs font-medium text-slate-500"
                        >
                           Late check-out grace (mins)
                        </label>
                        <input
                           id="rec-late-grace"
                           type="number"
                           min="0"
                           step="15"
                           value={checkInPreferences.lateCheckOutGraceMins}
                           onChange={(e) =>
                              setCheckInPreferences((prev) => ({
                                 ...prev,
                                 lateCheckOutGraceMins: e.target.value,
                              }))
                           }
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-[#f8fafc] px-3.5 py-2.5 sm:col-span-3">
                        <div>
                           <div className="text-xs font-semibold text-slate-900">
                              Require government ID before key handover
                           </div>
                           <div className="text-[11px] text-slate-500">
                              Block check-in completion until primary guest ID number is recorded
                           </div>
                        </div>
                        <button
                           type="button"
                           role="switch"
                           aria-label="Require government ID before key handover"
                           aria-checked={
                              checkInPreferences.requireGovIdBeforeKey ? "true" : "false"
                           }
                           onClick={() =>
                              setCheckInPreferences((prev) => ({
                                 ...prev,
                                 requireGovIdBeforeKey: !prev.requireGovIdBeforeKey,
                              }))
                           }
                           className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              checkInPreferences.requireGovIdBeforeKey
                                 ? "bg-[#0b2556]"
                                 : "bg-slate-200"
                           }`}
                        >
                           <span
                              className={`pointer-events-none inline-block size-5 rounded-full bg-white shadow-xs transition-transform ${
                                 checkInPreferences.requireGovIdBeforeKey
                                    ? "translate-x-5"
                                    : "translate-x-0"
                              }`}
                           />
                        </button>
                     </div>

                     <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-[#f8fafc] px-3.5 py-2.5 sm:col-span-3">
                        <div>
                           <div className="text-xs font-semibold text-slate-900">
                              Prompt balance collection on &ldquo;Pay at hotel&rdquo; stays
                           </div>
                           <div className="text-[11px] text-slate-500">
                              Highlight unpaid room balance immediately during check-in
                           </div>
                        </div>
                        <button
                           type="button"
                           role="switch"
                           aria-label="Prompt balance collection on Pay at hotel stays"
                           aria-checked={
                              checkInPreferences.autoPromptBalanceAtCheckIn ? "true" : "false"
                           }
                           onClick={() =>
                              setCheckInPreferences((prev) => ({
                                 ...prev,
                                 autoPromptBalanceAtCheckIn: !prev.autoPromptBalanceAtCheckIn,
                              }))
                           }
                           className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              checkInPreferences.autoPromptBalanceAtCheckIn
                                 ? "bg-[#0b2556]"
                                 : "bg-slate-200"
                           }`}
                        >
                           <span
                              className={`pointer-events-none inline-block size-5 rounded-full bg-white shadow-xs transition-transform ${
                                 checkInPreferences.autoPromptBalanceAtCheckIn
                                    ? "translate-x-5"
                                    : "translate-x-0"
                              }`}
                           />
                        </button>
                     </div>
                  </div> */}

                  
  <div className="mb-3 flex items-baseline justify-between gap-2">
    <h2 className="text-sm font-bold text-slate-900">
      Property
    </h2>
    <span className="text-xs text-slate-400">Managed by the owner</span>
  </div>

  
  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 py-3">
    <div>
      <h3 className="text-xs font-bold text-slate-900">
        Sri Aurobindo Heritage Stay
      </h3>
      <p className="text-xs text-slate-500">
        Puducherry . 31 rooms
      </p>
    </div>
  </div>

 
  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 py-3">
    <div>
      <h3 className="text-xs font-bold text-slate-900">
        Your role
      </h3>
      <p className="text-xs text-slate-500">
        Front desk . can check in, edit rooms and see bookings. payouts are hidden.
      </p>
    </div>
  </div>
               </section>
            </div>

           
            <div className="space-y-4 xl:col-span-5">
               
               
<section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">


  <div className="mb-3">
    <h2 className="text-sm font-bold text-slate-900">
      Security
    </h2>
  </div>


  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 py-3">
    <div>
      <h3 className="text-xs font-bold text-slate-900">
        Password
      </h3>
      <p className="text-xs text-slate-500">
        Last changed 2 Dec 2026
      </p>
    </div>

    <button
      type="button"
      className="shrink-0 text-xs font-semibold text-[#0b2556] hover:text-blue-600 cursor-pointer"
    >
      Change
    </button>
  </div>


  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 py-3">
    <div>
      <h3 className="text-xs font-bold text-slate-900">
        Desk PIN
      </h3>
      <p className="text-xs text-slate-500">
        4 digits to unlock check-in on a shared tablet
      </p>
    </div>

    <button
      type="button"
      className="shrink-0 text-xs font-semibold text-[#0b2556] hover:text-blue-600 cursor-pointer"
    >
      Change
    </button>
  </div>

  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 py-3">
    <div>
      <h3 className="text-xs font-bold text-slate-900">
        Log out everywhere
      </h3>
      <p className="text-xs text-slate-500">
        Ends all sessions on other devices
      </p>
    </div>

    <button
      type="button"
      className="shrink-0 text-xs font-semibold text-[#0b2556] hover:text-blue-600 cursor-pointer"
    >
      Log out
    </button>
  </div>

  <div className="mt-1 rounded-lg bg-[#e5ebff] px-3 py-2.5">
    <p className="text-xs leading-relaxed text-[#0b2556]">
      Your owner can reset your login. Halt staff never ask for your password.
    </p>
  </div>

</section>


               <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  <h2 className="text-sm font-bold text-slate-900">Front desk alerts</h2>

                  <ul className="mt-3 divide-y divide-slate-100">
                     {deskAlerts.map((item) => (
                        <li
                           key={item.id}
                           className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-1"
                        >
                           <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900">
                                 {item.label}
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                                 {item.description}
                              </p>
                           </div>
                           <button
                              type="button"
                              role="switch"
                              aria-label={item.label}
                              aria-checked={item.enabled ? "true" : "false"}
                              onClick={() => toggleAlert(item.id)}
                              className={`mt-0.5 relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                                 item.enabled ? "bg-[#0b2556]" : "bg-slate-200"
                              }`}
                           >
                              <span
                                 className={`pointer-events-none inline-block size-4 rounded-full bg-white shadow-xs transition-transform ${
                                    item.enabled ? "translate-x-4" : "translate-x-0"
                                 }`}
                              />
                           </button>
                        </li>
                     ))}
                  </ul>
               </section>
            </div>
         </div>
      </form>
   );
}