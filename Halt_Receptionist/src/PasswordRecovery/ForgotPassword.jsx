
import { useState } from "react";


const HIGHLIGHTS = [
   "Verified listing badge that guests trust",
   "Calendar, rates and channels in one view",
   "Check-in with ID capture and room status",
];

export default function ForgotPassword({
  initialIdentifier = "",
  onBack,
  onSubmit,
  loading = false,
  error = "",
}) {
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg("");
    await onSubmit(identifier.trim(), setSuccessMsg);
  };

  return (
    <div className="flex min-h-dvh w-full bg-[#faf9f6]">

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

      <section className="flex min-h-dvh w-full items-center justify-center bg-[#faf9f6] px-5 py-10 lg:w-[52%] lg:px-10">

        <div className="w-full max-w-[373px]">

          <button
            type="button"
            onClick={onBack}
            className="mb-5 flex items-center gap-1 text-xs font-semibold text-slate-800 transition hover:text-[#f28b27]"
          >
            <span>‹</span>
            Back to log in
          </button>

          <h2 className="text-2xl font-bold tracking-tight text-[#172c53] sm:text-[25px]">
            Forgot your password?
          </h2>

          <p className="mt-2 text-[13px] leading-[1.5] text-slate-500">
            Enter the email or phone number on your account.
            We will send a reset link by email, or a 6 digit code
            by SMS.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">

            <div>
              <label
                htmlFor="reset-identifier"
                className="mb-2 block text-xs font-bold text-slate-800"
              >
                Email or phone
              </label>

              <input
                id="reset-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="owner@example.com"
                required
                autoComplete="username"
                className="h-[43px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#10234d] focus:ring-2 focus:ring-[#10234d]/10"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            {successMsg && (
              <p className="rounded-lg bg-green-50 p-3 text-xs leading-relaxed text-green-700">
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-[47px] w-full rounded-xl bg-[#f28b27] text-sm font-bold text-[#172c53] shadow-sm transition hover:bg-[#e77e18] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>

          </form>

          <div className="mt-4 rounded-lg bg-[#e5edfc] px-3 py-3">
            <p className="text-[11px] leading-[1.5] text-[#405575]">
              The link works for 30 minutes and can be used once.
              Front desk staff can also ask the owner to reset
              their login.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
}
