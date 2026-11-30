// Base URL of the backend. Set VITE_API_URL in .env (local) or in Vercel settings (deployed).
export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export type Example = {
  id: number;
  title: string;
  created_at: string;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data;
}

export function getExamples() {
  return request<Example[]>('/api/example');
}

export function createExample(title: string) {
  return request<Example>('/api/example', {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}



// For recipe listings, we can define a Recipe type and functions to get and create recipes.
export type Recipe = {
  id: number;
  profile_id: number;   // need to add auth to get this!
  author?: string | null;
  title: string;
  description: string | null;
  ingredients: string | null;
  tools: string | null;
  time_needed: string | null;
  serving_size: string | null;
  steps: string | null;
  image_path: string | null;
  created_at: string;
  last_edited_at: string;
  deleted_at: string | null;
};

export function getRecipes() {
  return request<Recipe[]>('/api/recipe');
}

export function createRecipe(
  recipe: {
    title: string;
    description?: string;
    ingredients?: string;
    tools?: string;
    time_needed?: string;
    serving_size?: string;
    steps?: string;
    image_path?: string;
  },
  accessToken?: string,
) {
  return request<Recipe>('/api/recipe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(recipe),
  });
}

export type ProfileStats = {
  recipesSaved: number | 'N/A';
  recipesCreated: number;
  recipesLiked: number | 'N/A';
  recipesCommented: number | 'N/A';
  recipesShared: number | 'N/A';
};

export type Profile = {
  id: number;
  auth_user_id: string | null;
  name: string | null;
  email: string;
  created_at: string;
  deleted_at: string | null;
  is_demo: boolean;
  stats: ProfileStats;
};

export function getProfile(profileId: number) {
  return request<Profile>(`/api/profile/${profileId}`);
}

export function ensureProfile(authUserId: string) {
  return request<Profile>('/api/profile', {
    method: 'POST',
    body: JSON.stringify({ authUserId }),
  });
}

export function setProfileName(name: string, accessToken: string) {
  return request<{ name: string }>('/api/profile/name', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ name }),
  });
}
