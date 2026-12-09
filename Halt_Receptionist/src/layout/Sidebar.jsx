import { useEffect, useRef, useState } from "react";
import {NAV_ITEMS}  from "../data/navItems";

export default function Sidebar({
   open,
   setOpen,
   onKeyDown,
   sideRef,
   closeRef,
   properties,
   propertyIndex,
   onSelectProperty,
   setPropertyIndex,
   activeNav,
   onLogout,
   onSelectNav,
   setActiveNav,
}) {
   const [menu, setMenu] = useState(null);
   const wrapRef = useRef(null);
   const buttonRef = useRef(null);
   const menuRef = useRef(null);

   const currentProperty = properties[propertyIndex] ?? properties[0];

   const items = () => [...(menuRef.current?.querySelectorAll("[role^=menuitem]") ?? [])];

   useEffect(() => {
      if (!menu) return undefined;
      const list = items();
      if (list.length > 0) {
         (menu === "last" ? list[list.length - 1] : list[propertyIndex] ?? list[0]).focus();
      }
      const onClick = (event) => {
         if (!wrapRef.current?.contains(event.target)) setMenu(null);
      };
      document.addEventListener("click", onClick);
      return () => document.removeEventListener("click", onClick);
   }, [menu, propertyIndex]);

   const closeMenu = () => {
      setMenu(null);
      buttonRef.current?.focus();
   };

   const chooseProperty = (i) => {
      (onSelectProperty ?? setPropertyIndex)?.(i);
      closeMenu();
   };

   const onButtonKey = (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      setMenu(event.key === "ArrowUp" ? "last" : "chosen");
   };

   const onMenuKey = (event) => {
      const list = items();
      const i = list.indexOf(document.activeElement);
      const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[event.key];
      if (next !== undefined && list.length > 0) {
         event.preventDefault();
         list[(next + list.length) % list.length].focus();
      } else if (event.key === "Escape") {
         event.preventDefault();
         event.stopPropagation();
         closeMenu();
      }
   };

   const onMenuBlur = (event) => {
      if (!wrapRef.current?.contains(event.relatedTarget)) setMenu(null);
   };

   const dialog = open ? { role: "dialog", "aria-modal": "true", "aria-label": "Menu" } : {};

   return (
      <>
         <aside
            ref={sideRef}
            id="sb-app-side"
            data-open={open ? "" : undefined}
            onKeyDown={onKeyDown}
            {...dialog}
            className="flex-col bg-[#081c42] text-white transition-transform duration-300 ease-out motion-reduce:transition-none max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:hidden max-lg:w-64 max-lg:shadow-2xl max-lg:data-open:flex lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[232px] lg:shrink-0 max-lg:starting:-translate-x-full"
         >

            <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3.5">
               <div className="flex min-w-0 items-center gap-2.5">
                  <svg className="size-8 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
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
                  <div className="min-w-0">
                     <div className="truncate text-[15px] leading-tight font-bold tracking-wide text-white">
                        HALT
                     </div>
                     <div className="mt-0.5 truncate text-[11px] leading-tight text-[#9cb0d1]">
                        Front desk app
                     </div>
                  </div>
               </div>

               <button
                  ref={closeRef}
                  type="button"
                  id="sb-app-close"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#9cb0d1] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f48a20] lg:hidden"
               >
                  <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                     <path d="M18 6 6 18" />
                     <path d="m6 6 12 12" />
                  </svg>
               </button>
            </div>

            <div className="px-3.5">
               <div ref={wrapRef} id="sb-app-ws-wrap" onBlur={onMenuBlur} className="relative">
                  <button
                     ref={buttonRef}
                     type="button"
                     id="sb-app-ws"
                     onClick={() => setMenu(menu ? null : "chosen")}
                     onKeyDown={onButtonKey}
                     aria-haspopup="menu"
                     aria-expanded={menu ? "true" : "false"}
                     aria-controls="sb-app-ws-menu"
                     className="block w-full cursor-pointer rounded-xl bg-[#142a54] px-3.5 py-3 text-left transition-colors hover:bg-[#1a3363] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f48a20]"
                  >
                     <span className="block text-[11px] leading-tight text-[#8fa4c7]">
                        Property
                     </span>
                     <span className="mt-1 block text-[13px] leading-snug font-semibold text-white">
                        {currentProperty.name}
                     </span>
                     <span className="mt-1 block text-[11px] leading-tight text-[#9cb0d1]">
                        {currentProperty.meta}
                     </span>
                  </button>

                  <div
                     ref={menuRef}
                     id="sb-app-ws-menu"
                     role="menu"
                     aria-label="Properties"
                     hidden={!menu}
                     onKeyDown={onMenuKey}
                     className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-xl bg-[#12264d] p-1.5 shadow-xl ring-1 ring-white/15"
                  >
                     {properties.map((prop, i) => (
                        <button
                           key={prop.id ?? prop.name}
                           type="button"
                           role="menuitemradio"
                           aria-checked={i === propertyIndex ? "true" : "false"}
                           tabIndex="-1"
                           onClick={() => chooseProperty(i)}
                           className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/10 focus:bg-white/10 focus:outline-hidden"
                        >
                           <span className="min-w-0">
                              <span className="block truncate text-xs font-semibold text-white">
                                 {prop.name}
                              </span>
                              <span className="block truncate text-[11px] text-[#9cb0d1]">
                                 {prop.meta}
                              </span>
                           </span>
                           {i === propertyIndex && (
                              <span className="size-2 shrink-0 rounded-full bg-[#f48a20]" aria-hidden="true" />
                           )}
                        </button>
                     ))}
                  </div>
               </div>
            </div>

            <nav aria-label="Main" className="mt-4 flex min-h-0 flex-1 flex-col px-3.5">
               <ul className="flex flex-col gap-1">
                  {NAV_ITEMS.map((item) => {
                     const isActive = activeNav === item.id;
                     return (
                        <li key={item.id}>
                           <a
                              href={`#${item.id}`}
                              onClick={(e) => {
   e.preventDefault();
   (onSelectNav ?? setActiveNav)?.(item.id);
   setOpen?.(false);
}}
                              aria-current={isActive ? "page" : undefined}
                              className={
                                 isActive
                                    ? "flex items-center rounded-lg bg-[#f48a20] px-3.5 py-2.5 text-[13px] font-semibold text-[#081c42] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                    : "flex items-center rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-[#dbe4f3] transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f48a20]"
                              }
                           >
                              {item.label}
                           </a>
                        </li>
                     );
                  })}
               </ul>
            </nav>

            <div className="p-3.5">
               <div className="flex items-center gap-2.5 rounded-xl bg-[#142a54] px-3 py-2.5">
                  <span
                     aria-hidden="true"
                     className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f48a20] text-xs font-bold text-[#081c42]"
                  >
                     PN
                  </span>
                  <div className="min-w-0 flex-1">
                     <div className="truncate text-xs font-semibold leading-tight text-white">
                        Priya N.
                     </div>
                     <div className="mt-0.5 truncate text-[11px] leading-tight text-[#9cb0d1]">
                        Front desk · shift 08-16
                     </div>
                  </div>
                  {onLogout && (
         <button
            type="button"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#9cb0d1] transition-colors hover:bg-[#1d3970] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f48a20]"
         >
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
               <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
               <polyline points="16 17 21 12 16 7" />
               <line x1="21" x2="9" y1="12" y2="12" />
            </svg>
         </button>
      )}
               </div>
            </div>
         </aside>

         <div
            id="sb-app-scrim"
            hidden={!open}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
         />
      </>
   );
}