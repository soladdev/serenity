import axios from 'axios';

const BASE_URL = process.env.BASE_URL;
export const apiPosts = axios.create({
  baseURL: `${BASE_URL}/api`
});
