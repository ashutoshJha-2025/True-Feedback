import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
});

let refreshPromise = null;
let accessTokenVersion = 0;

api.interceptors.request.use((config) => {
    config.accessTokenVersion = accessTokenVersion;
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isExpiredAccessToken =
            error.response?.status === 401 &&
            error.response?.data?.code === "ACCESS_TOKEN_EXPIRED";

        if (!isExpiredAccessToken || !originalRequest || originalRequest._retry) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        if (originalRequest.accessTokenVersion !== accessTokenVersion) {
            return api(originalRequest);
        }

        try {
            if (!refreshPromise) {
                refreshPromise = api.post("/api/auth/refresh")
                    .then((response) => {
                        accessTokenVersion += 1;
                        return response;
                    })
                    .finally(() => {
                        refreshPromise = null;
                    });
            }

            await refreshPromise;
            return api(originalRequest);
        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

export default api;