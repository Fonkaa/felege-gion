import axios from 'axios';

export const mobileClient = axios.create({
  baseURL: 'http://192.168.137.181/api/v1', // Updated to your PC's active Wi-Fi IP
  headers: {
    'Content-Type': 'application/json',
  },
});
