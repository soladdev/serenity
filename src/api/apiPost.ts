import { REACT_APP_BASE_URL } from '@features/global/constants';
import axios from 'axios';

export const apiPosts = axios.create({
  baseURL: `${REACT_APP_BASE_URL}/api`
});
