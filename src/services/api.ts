import axios from 'axios';
import { SquadApiResponse } from '../types';

const API_BASE = '/api';

export async function getSquadData(): Promise<SquadApiResponse> {
  const response = await axios.get<SquadApiResponse>(`${API_BASE}/squad`);
  return response.data;
}

export async function forceRefreshCache(): Promise<{ success: boolean; message: string; data: SquadApiResponse }> {
  const response = await axios.post(`${API_BASE}/cache/refresh`);
  return response.data;
}
