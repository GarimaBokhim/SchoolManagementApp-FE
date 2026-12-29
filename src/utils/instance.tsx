
import axios from "axios";

export const api = axios.create({
  baseURL: "",
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);

    if (config.url?.includes("/Authentication/login")) {
      return config;
    }

    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
      console.log("[API] Token added to Authorization header");
    }
    return config;
  },
  (err) => {
    console.error("[API Request Error]", err.message);
    return Promise.reject(err);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    const axiosError = axios.isAxiosError(error) ? error : undefined;
    const responseData =
      axiosError?.response?.data &&
      typeof axiosError.response.data !== "string"
        ? JSON.stringify(axiosError.response.data)
        : axiosError?.response?.data;
    console.error("[API Response Error]", {
      status: axiosError?.response?.status,
      url: axiosError?.config?.url,
      message:
        axiosError?.message ||
        (error instanceof Error ? error.message : "Unknown API response error"),
      code: axiosError?.code,
      data: responseData,
    });

    return Promise.reject(error);
  }
);
