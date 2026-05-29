import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({ baseURL: BASE_URL });

export const api = {
  get: (url, params) => axiosInstance.get(url, { params }).then(r => r.data),
  post: (url, data) => axiosInstance.post(url, data).then(r => r.data),
  put: (url, data) => axiosInstance.put(url, data).then(r => r.data),
  delete: (url) => axiosInstance.delete(url).then(r => r.data),
};
