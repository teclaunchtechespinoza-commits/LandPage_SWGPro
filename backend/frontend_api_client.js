/**
 * SGW Pro — Cliente de API para o frontend React
 *
 * Substitui o localStorage por chamadas reais ao backend.
 * Coloque em: frontend/src/services/api.js
 */

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1";

// ──────────────────────────────────────────────────────────
// Token management (em memória + sessionStorage)
// Nota: refresh token em httpOnly cookie seria ideal,
// mas como o backend usa JSON body, usamos sessionStorage.
// NUNCA armazenar access_token no localStorage.
// ──────────────────────────────────────────────────────────
let _accessToken = null;

const TokenStore = {
  getAccess: () => _accessToken,
  setAccess: (token) => { _accessToken = token; },
  getRefresh: () => sessionStorage.getItem("sgw_refresh"),
  setRefresh: (token) => sessionStorage.setItem("sgw_refresh", token),
  clear: () => {
    _accessToken = null;
    sessionStorage.removeItem("sgw_refresh");
  },
};

// ──────────────────────────────────────────────────────────
// Fetch wrapper com refresh automático
// ──────────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (TokenStore.getAccess()) {
    headers["Authorization"] = `Bearer ${TokenStore.getAccess()}`;
  }

  let response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // Token expirado — tenta renovar automaticamente
  if (response.status === 401 && TokenStore.getRefresh()) {
    const renewed = await _refreshTokens();
    if (renewed) {
      headers["Authorization"] = `Bearer ${TokenStore.getAccess()}`;
      response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    } else {
      TokenStore.clear();
      window.dispatchEvent(new CustomEvent("sgw:unauthorized"));
      throw new ApiError(401, "Sessão expirada. Faça login novamente.");
    }
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.detail || "Erro desconhecido");
  }

  if (response.status === 204) return null;
  return response.json();
}

async function _refreshTokens() {
  const refresh = TokenStore.getRefresh();
  if (!refresh) return false;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    TokenStore.setAccess(data.access_token);
    TokenStore.setRefresh(data.refresh_token);
    return true;
  } catch {
    return false;
  }
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

// ──────────────────────────────────────────────────────────
// Auth
// ──────────────────────────────────────────────────────────
export const AuthAPI = {
  async login(username, password) {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    TokenStore.setAccess(data.access_token);
    TokenStore.setRefresh(data.refresh_token);
    return data;
  },

  async logout() {
    const refresh = TokenStore.getRefresh();
    if (refresh) {
      await apiFetch("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refresh_token: refresh }),
      }).catch(() => {});
    }
    TokenStore.clear();
  },

  async me() {
    return apiFetch("/auth/me");
  },

  isAuthenticated() {
    return !!TokenStore.getAccess() || !!TokenStore.getRefresh();
  },
};

// ──────────────────────────────────────────────────────────
// Licenças
// ──────────────────────────────────────────────────────────
export const LicensesAPI = {
  /**
   * Criar nova licença.
   * IMPORTANTE: NÃO enviar sgwPassword — apenas sgwUsername.
   */
  async create(formData) {
    // Garante que senha nunca é enviada
    const { sgwPassword, ...safeData } = formData;

    // Converte camelCase do formulário para snake_case da API
    return apiFetch("/licenses", {
      method: "POST",
      body: JSON.stringify({
        customer_name: safeData.customerName,
        customer_document: safeData.customerDocument,
        document_type: safeData.documentType,
        customer_phone: safeData.customerPhone || null,
        customer_email: safeData.customerEmail || null,
        region: safeData.region,
        vehicle_vin: safeData.vehicleVin,
        vehicle_plate: safeData.vehiclePlate || null,
        vehicle_model: safeData.vehicleModel || null,
        vehicle_year: safeData.vehicleYear || null,
        equipment_type: safeData.equipmentType,
        equipment_serial: safeData.equipmentSerial,
        sgw_username: safeData.sgwUsername || null,
        observations: safeData.observations || null,
        screenshot_count: safeData.screenshotCount || 0,
      }),
    });
  },

  async list({ page = 1, limit = 20, status, search } = {}) {
    const params = new URLSearchParams({ page, limit });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    return apiFetch(`/licenses?${params}`);
  },

  async get(id) {
    return apiFetch(`/licenses/${id}`);
  },

  async update(id, data) {
    return apiFetch(`/licenses/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async revoke(id, reason) {
    return apiFetch(`/licenses/${id}/revoke`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  },

  async verify(licenseKey, vehicleVin, equipmentSerial) {
    return apiFetch("/licenses/verify", {
      method: "POST",
      body: JSON.stringify({
        license_key: licenseKey,
        vehicle_vin: vehicleVin,
        equipment_serial: equipmentSerial,
      }),
    });
  },
};
