import axios from "axios";
import { API_BASE_URL} from "../../const";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL || 'http://localhost:5000'
,
  withCredentials: true,
});

export default axiosInstance;
