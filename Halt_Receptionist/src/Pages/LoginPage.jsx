import { useState } from "react";

const HIGHLIGHTS = [
   "Verified listing badge that guests trust",
   "Calendar, rates and channels in one view",
   "Check-in with ID capture and room status",
];

export default function LoginPage({
   onLogin,
   onRegisterOwner,
   onOpenFrontDeskInvite,
   onForgotPassword,
}) {
   const [roleTab, setRoleTab] = useState("front-desk");
   const [identifier, setIdentifier] = useState("divya@seabreeze.example");
   const [password, setPassword] = useState("•••••••••••");
   const [showPassword, setShowPassword] = useState(false);
   const [keepLoggedIn, setKeepLoggedIn] = useState(false);
   const [submitting, setSubmitting] = useState(false);
   const [errorMsg, setErrorMsg] = useState(null);
   const [statusMsg, setStatusMsg] = useState(null);

   const handleSelectRoleTab = (nextTab) => {
      setRoleTab(nextTab);
      setErrorMsg(null);
      if (nextTab === "owner") {
         setStatusMsg("Try to login on Owner portal");
      } else {
         setStatusMsg(null);
      }
   };

   const handleSubmit = async (e) => {
      e.preventDefault();
      setErrorMsg(null);
      setStatusMsg(null);

      if (roleTab === "owner") {
         setErrorMsg("Owner login is static in this front desk app. Switch to Front desk to log in.");
         return;
      }

      if (!identifier.trim() || !password.trim()) {
         setErrorMsg("Please enter your email or phone number and password.");
         return;
      }

      setSubmitting(true);
      try {
         if (onLogin) {
            await onLogin({
               role: "front-desk",
               identifier: identifier.trim(),
               password,
               keepLoggedIn,
            });
         }
      } catch (err) {
         setErrorMsg(err?.message || "Unable to log in. Please check your credentials.");
      } finally {
         setSubmitting(false);
      }
   };

   const handleForgot = (e) => {
      e.preventDefault();
      setErrorMsg(null);
      if (onForgotPassword) {
         onForgotPassword({ role: "front-desk", identifier: identifier.trim() });
         return;
      }
      setStatusMsg(
         identifier.trim()
            ? `Password reset instructions sent to ${identifier.trim()}.`
            : "Enter your email or phone above to reset your password."
      );
   };

   const handleRegister = (e) => {
      e.preventDefault();
      setErrorMsg(null);
      if (onRegisterOwner) {
         onRegisterOwner();
         return;
      }
      setStatusMsg("Owner registration is not available in the front desk app.");
   };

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
            <div className="w-full max-w-[390px]">
               <div>
                  <h2 className="text-[22px] font-bold tracking-tight text-[#0f172a]">
                     Welcome back
                  </h2>
                  <p className="mt-1 text-xs text-[#64748b]">
                     Log in to manage bookings, rooms and check-ins.
                  </p>
               </div>

               <div
                  role="tablist"
                  aria-label="Account role"
                  className="mt-6 grid grid-cols-2 rounded-lg bg-[#eef1f6] p-1"
               >
                  <button
                     type="button"
                     role="tab"
                     aria-selected={roleTab === "owner"}
                     onClick={() => handleSelectRoleTab("owner")}
                     className={`h-8 cursor-pointer rounded-md text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42] ${
                        roleTab === "owner"
                           ? "bg-white text-[#0f172a] shadow-2xs"
                           : "text-[#64748b] hover:text-[#0f172a]"
                     }`}
                  >
                     Owner
                  </button>
                  <button
                     type="button"
                     role="tab"
                     aria-selected={roleTab === "front-desk"}
                     onClick={() => handleSelectRoleTab("front-desk")}
                     className={`h-8 cursor-pointer rounded-md text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42] ${
                        roleTab === "front-desk"
                           ? "bg-white text-[#0f172a] shadow-2xs"
                           : "text-[#64748b] hover:text-[#0f172a]"
                     }`}
                  >
                     Front desk
                  </button>
               </div>

               {errorMsg && (
                  <div
                     role="alert"
                     className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                  >
                     {errorMsg}
                  </div>
               )}

               {statusMsg && (
                  <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
                     {statusMsg}
                  </div>
               )}

               <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                     <label
                        htmlFor="login-identifier"
                        className="block text-xs font-semibold text-[#1e293b]"
                     >
                        Email or phone
                     </label>
                     <input
                        id="login-identifier"
                        type="text"
                        autoComplete="username"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="divya@seabreeze.example"
                        className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3.5 text-xs font-medium text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#081c42] focus:outline-hidden"
                     />
                  </div>

                  <div>
                     <label
                        htmlFor="login-password"
                        className="block text-xs font-semibold text-[#1e293b]"
                     >
                        Password
                     </label>
                     <div className="relative mt-1.5">
                        <input
                           id="login-password"
                           type={showPassword ? "text" : "password"}
                           autoComplete="current-password"
                           value={password}
                           onChange={(e) => setPassword(e.target.value)}
                           placeholder="•••••••••••"
                           className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-white pr-10 pl-3.5 text-xs font-medium text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#081c42] focus:outline-hidden"
                        />
                        <button
                           type="button"
                           onClick={() => setShowPassword((prev) => !prev)}
                           aria-label={showPassword ? "Hide password" : "Show password"}
                           className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-slate-100 hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                        >
                           {showPassword ? (
                              <svg
                                 className="size-4"
                                 viewBox="0 0 24 24"
                                 fill="none"
                                 stroke="currentColor"
                                 strokeWidth="1.8"
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 aria-hidden="true"
                              >
                                 <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                                 <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                                 <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                                 <path d="m2 2 20 20" />
                              </svg>
                           ) : (
                              <svg
                                 className="size-4"
                                 viewBox="0 0 24 24"
                                 fill="none"
                                 stroke="currentColor"
                                 strokeWidth="1.8"
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 aria-hidden="true"
                              >
                                 <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                                 <circle cx="12" cy="12" r="3" />
                              </svg>
                           )}
                        </button>
                     </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
                     <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#334155]">
                        <input
                           type="checkbox"
                           checked={keepLoggedIn}
                           onChange={(e) => setKeepLoggedIn(e.target.checked)}
                           className="size-3.5 cursor-pointer rounded border-[#cbd5e1] accent-[#081c42]"
                        />
                        <span>Keep me logged in</span>
                     </label>

                     <a
                        href="#forgot-password"
                        onClick={handleForgot}
                        className="font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
                     >
                        Forgot password?
                     </a>
                  </div>

                  <button
                     type="submit"
                     disabled={submitting}
                     className="mt-1 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-[#f48a20] px-4 text-xs font-bold text-[#141414] shadow-2xs transition-colors hover:bg-[#e57d14] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                  >
                     {submitting ? "Logging in..." : "Log in"}
                  </button>
               </form>

               <div className="mt-6 space-y-2.5 text-center text-xs leading-relaxed text-[#64748b]">
                  <p>
   Front desk logins are created by the owner.{" "}
   <a
      href="#front-desk-invite"
      onClick={(e) => {
         e.preventDefault();
         onOpenFrontDeskInvite?.();
      }}
      className="font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
   >
      Use the invite link you received.
   </a>
</p>
                  <p>
                     List your property?{" "}
                     <a
                        href="#register-owner"
                        onClick={handleRegister}
                        className="font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
                     >
                        Register as owner
                     </a>
                  </p>
               </div>
            </div>
         </main>
      </div>
   );
}