const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function isBackendConfigured() {
   return Boolean(API_BASE);
}

async function request(path, options = {}) {
   if (!API_BASE) {
      throw new Error("Backend API URL is not configured.");
   }

   const res = await fetch(`${API_BASE}${path}`, {
      headers: {
         "Content-Type": "application/json",
         ...(options.headers || {}),
      },
      ...options,
   });

   if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || `Request failed (${res.status})`);
   }

   return res.status === 204 ? null : res.json();
}

export function fetchProperties(signal) {
   return request("/properties", { signal });
}

export function fetchFrontDeskToday({ propertyId, query = "", signal }) {
   const params = new URLSearchParams();
   if (propertyId !== undefined && propertyId !== null) {
      params.set("propertyId", String(propertyId));
   }
   if (query.trim()) {
      params.set("q", query.trim());
   }
   const qs = params.toString();
   return request(`/front-desk/today${qs ? `?${qs}` : ""}`, { signal });
}

export function fetchCheckInBooking({ bookingRef, propertyId, signal }) {
   const params = new URLSearchParams();
   if (propertyId) params.set("propertyId", String(propertyId));
   const qs = params.toString();
   return request(
      `/stays/${encodeURIComponent(bookingRef)}/check-in${qs ? `?${qs}` : ""}`,
      { signal }
   );
}

export function submitCheckIn(lineId, payload) {
   return request(`/stays/${encodeURIComponent(lineId)}/check-in`, {
      method: "POST",
      body: JSON.stringify(payload),
   });
}

export function fetchRoomBoard({ listingId, query = "", signal }) {
   const params = new URLSearchParams();
   if (query.trim()) params.set("q", query.trim());
   const qs = params.toString();
   return request(
      `/listings/${encodeURIComponent(listingId)}/calendar${qs ? `?${qs}` : ""}`,
      { signal }
   );
}

export function updateRoomAction(listingId, roomNumber, action, payload = {}) {
   return request(
      `/listings/${encodeURIComponent(listingId)}/rooms/${encodeURIComponent(roomNumber)}/${encodeURIComponent(action)}`,
      {
         method: "POST",
         body: JSON.stringify(payload),
      }
   );
}

export function fetchBookings({ propertyId, filter = "all-upcoming", query = "", signal }) {
   const params = new URLSearchParams();
   if (propertyId) params.set("propertyId", String(propertyId));
   if (filter) params.set("filter", filter);
   if (query.trim()) params.set("q", query.trim());
   const qs = params.toString();
   return request(`/bookings${qs ? `?${qs}` : ""}`, { signal });
}

export function updateBookingStatus(ref, status) {
   return request(`/bookings/${encodeURIComponent(ref)}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
   });
}

export function checkOutBooking(ref) {
   return request(`/bookings/${encodeURIComponent(ref)}/checkout`, {
      method: "POST",
   });
}

export function triggerAttentionAction(id, action) {
   return request(`/front-desk/attention/${encodeURIComponent(id)}/action`, {
      method: "POST",
      body: JSON.stringify({ action }),
   });
}

export function fetchFrontDeskSettings({ propertyId, signal }) {
   const params = new URLSearchParams();
   if (propertyId) params.set("propertyId", String(propertyId));
   const qs = params.toString();
   return request(`/front-desk/settings${qs ? `?${qs}` : ""}`, { signal });
}

export function updateFrontDeskSettings({ propertyId, payload }) {
   return request("/front-desk/settings", {
      method: "PUT",
      body: JSON.stringify({ propertyId, ...payload }),
   });
}


export function isAuthBackendConfigured() {
   return Boolean(API_BASE);
}

async function authRequest(path, options = {}) {
   if (!API_BASE) {
      throw new Error("Backend API URL is not configured.");
   }

   const res = await fetch(`${API_BASE}${path}`, {
      headers: {
         "Content-Type": "application/json",
         ...(options.headers || {}),
      },
      ...options,
   });

   if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || `Authentication failed (${res.status})`);
   }

   return res.status === 204 ? null : res.json();
}

export function loginUser(payload) {
   return authRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
   });
}

export function requestPasswordReset(payload) {
   return authRequest("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
   });
}

export function acceptFrontDeskInvite(payload) {
   return request("/auth/front-desk/accept-invite", {
      method: "POST",
      body: JSON.stringify(payload),
   });
}