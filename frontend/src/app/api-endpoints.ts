export const API_V1 = '/api/v1';

export const API_ENDPOINTS = {
  bootstrap: `${API_V1}/bootstrap`,
  auth: {
    login: `${API_V1}/auth/login`,
    register: `${API_V1}/auth/register`,
  },
} as const;
