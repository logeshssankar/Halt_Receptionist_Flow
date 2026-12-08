import { useState } from "react";

const HIGHLIGHTS = [
   "Verified listing badge that guests trust",
   "Calendar, rates and channels in one view",
   "Check-in with ID capture and room status",
];

function EyeIcon({ visible }) {
   if (visible) {
      return (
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
      );
   }

   return (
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
   );
}

export default function ResetPasswordPage({
   identifier = "",
   onResetPassword,
   onBackToLogin,
}) {
   const [newPassword, setNewPassword] = useState("•••••••••••");
   const [confirmPassword, setConfirmPassword] = useState("•••••••••••");
   const [showNewPassword, setShowNewPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
   const [submitting, setSubmitting] = useState(false);
   const [errorMsg, setErrorMsg] = useState(null);
   const [doneMsg, setDoneMsg] = useState(null);

   const hasMinLength = newPassword.length >= 8;
   const hasLetterAndNumber = /[A-Za-z]/.test(newPassword) && /\d/.test(newPassword);

   const normalizedId = identifier.trim().toLowerCase();
   const normalizedNew = newPassword.trim().toLowerCase();
   const isNotIdentifier =
      Boolean(normalizedNew) && (!normalizedId || normalizedNew !== normalizedId);

   const matchesConfirmation =
      Boolean(confirmPassword) && newPassword === confirmPassword;

   const allValid =
      hasMinLength && hasLetterAndNumber && isNotIdentifier && matchesConfirmation;

   const handleSubmit = async (e) => {
      e.preventDefault();
      setErrorMsg(null);
      setDoneMsg(null);

      if (!hasMinLength) {
         setErrorMsg("Password must be at least 8 characters.");
         return;
      }
      if (!hasLetterAndNumber) {
         setErrorMsg("Password must include at least one letter and one number.");
         return;
      }
      if (!isNotIdentifier) {
         setErrorMsg("Password cannot be the same as your email or phone.");
         return;
      }
      if (!matchesConfirmation) {
         setErrorMsg("Passwords do not match.");
         return;
      }

      setSubmitting(true);
      try {
         if (onResetPassword) {
            await onResetPassword({
               identifier,
               password: newPassword,
            });
         }
         setDoneMsg("Your password has been updated. You can now log in.");
      } catch (err) {
         setErrorMsg(err?.message || "Unable to reset password. Please try again.");
      } finally {
         setSubmitting(false);
      }
   };

   const rules = [
      { id: "len", label: "At least 8 characters", met: hasMinLength },
      { id: "alnum", label: "One letter and one number", met: hasLetterAndNumber },
      { id: "id", label: "Not your email or phone", met: isNotIdentifier },
      { id: "match", label: "Matches the confirmation", met: matchesConfirmation },
   ];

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
                     Create a new password
                  </h2>
                  <p className="mt-1 text-xs text-[#64748b]">
                     Choose a password you have not used on Halt before.
                  </p>
               </div>

               {errorMsg && (
                  <div
                     role="alert"
                     className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                  >
                     {errorMsg}
                  </div>
               )}

               {doneMsg && (
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                     <span>{doneMsg}</span>
                     {onBackToLogin && (
                        <button
                           type="button"
                           onClick={onBackToLogin}
                           className="shrink-0 cursor-pointer font-bold underline underline-offset-2"
                        >
                           Log in
                        </button>
                     )}
                  </div>
               )}

               <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                     <label
                        htmlFor="reset-new-password"
                        className="block text-xs font-semibold text-[#1e293b]"
                     >
                        New password
                     </label>
                     <div className="relative mt-1.5">
                        <input
                           id="reset-new-password"
                           type={showNewPassword ? "text" : "password"}
                           autoComplete="new-password"
                           value={newPassword}
                           onChange={(e) => setNewPassword(e.target.value)}
                           placeholder="•••••••••••"
                           className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-white pr-10 pl-3.5 text-xs font-medium text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#081c42] focus:outline-hidden"
                        />
                        <button
                           type="button"
                           onClick={() => setShowNewPassword((prev) => !prev)}
                           aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                           className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-slate-100 hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                        >
                           <EyeIcon visible={showNewPassword} />
                        </button>
                     </div>

                     <ul className="mt-2.5 space-y-1.5 text-[11px]">
                        {rules.map((rule) => (
                           <li
                              key={rule.id}
                              className={`flex items-center gap-2 ${
                                 rule.met ? "text-[#15803d]" : "text-[#94a3b8]"
                              }`}
                           >
                              <span
                                 aria-hidden="true"
                                 className={`size-1.5 shrink-0 rounded-full ${
                                    rule.met ? "bg-[#15803d]" : "bg-[#cbd5e1]"
                                 }`}
                              />
                              <span>{rule.label}</span>
                           </li>
                        ))}
                     </ul>
                  </div>

                  <div>
                     <label
                        htmlFor="reset-confirm-password"
                        className="block text-xs font-semibold text-[#1e293b]"
                     >
                        Confirm new password
                     </label>
                     <div className="relative mt-1.5">
                        <input
                           id="reset-confirm-password"
                           type={showConfirmPassword ? "text" : "password"}
                           autoComplete="new-password"
                           value={confirmPassword}
                           onChange={(e) => setConfirmPassword(e.target.value)}
                           placeholder="•••••••••••"
                           className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-white pr-10 pl-3.5 text-xs font-medium text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#081c42] focus:outline-hidden"
                        />
                        <button
                           type="button"
                           onClick={() => setShowConfirmPassword((prev) => !prev)}
                           aria-label={
                              showConfirmPassword
                                 ? "Hide confirm password"
                                 : "Show confirm password"
                           }
                           className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-slate-100 hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                        >
                           <EyeIcon visible={showConfirmPassword} />
                        </button>
                     </div>
                  </div>

                  <button
                     type="submit"
                     disabled={submitting || !allValid}
                     className="mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-[#f48a20] px-4 text-xs font-bold text-[#141414] shadow-2xs transition-colors hover:bg-[#e57d14] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                  >
                     {submitting ? "Resetting..." : "Reset password"}
                  </button>
               </form>

               {onBackToLogin && (
                  <p className="mt-5 text-center text-xs text-[#64748b]">
                     Remembered your password?{" "}
                     <a
                        href="#login"
                        onClick={(e) => {
                           e.preventDefault();
                           onBackToLogin();
                        }}
                        className="font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
                     >
                        Back to log in
                     </a>
                  </p>
               )}
            </div>
         </main>
      </div>
   );
}