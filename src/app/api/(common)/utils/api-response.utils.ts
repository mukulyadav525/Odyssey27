export interface ApiResponse {
  success?: true;
  message?: string;
  errors?: { path: string; message: string }[];
}
