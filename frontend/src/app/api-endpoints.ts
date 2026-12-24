export const API_V1 = '/api/v1';

export const API_ENDPOINTS = {
  auth: {
    csrf: `${API_V1}/auth/csrf`,
    login: `${API_V1}/auth/login`,
    register: `${API_V1}/auth/register`,
    user: `${API_V1}/auth/user`,
  },
} as const;
