/**
 * 통합 API 클라이언트 (service-backoffice-web/services/api/client 패턴)
 */
import axios, { type AxiosInstance } from "axios";
import constants from "@/constants";

function createApiClient(): AxiosInstance {
  return axios.create({
    baseURL: constants.URLS.AGW,
    timeout: 10_000,
    headers: {
      "Content-Type": "application/json",
    },
    paramsSerializer: {
      serialize: (params: Record<string, unknown>) => {
        const urlSearchParams = new URLSearchParams();
        Object.entries(params ?? {}).forEach(([key, value]) => {
          if (value === null || value === undefined) return;
          if (Array.isArray(value)) {
            value.forEach((v) => urlSearchParams.append(key, String(v)));
          } else {
            urlSearchParams.append(key, String(value));
          }
        });
        return urlSearchParams.toString();
      },
    },
  });
}

const client = createApiClient();
export default client;
