import axios from "axios";
import { API_BASE_URL} from "../../const";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL || 'https://chronix-aacrgbaccefsaxgw.centralindia-01.azurewebsites.net',
  withCredentials: true,
});

export default axiosInstance;
