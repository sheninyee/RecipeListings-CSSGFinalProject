import { Router } from 'express';
import { supabase } from '../supabase.js';

const router = Router();

// GET /api/recipe -> list all rows, newest first
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('recipe')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  if (data.length === 0) return res.json([]);

  const profileIds = [...new Set(data.map((recipe) => recipe.profile_id))];
  const { data: profiles, error: profileError } = await supabase
    .from('profile')
    .select('id, name')
    .in('id', profileIds);

  if (profileError) return res.status(500).json({ error: profileError.message });

  const profileNames = new Map(profiles.map((profile) => [profile.id, profile.name]));
  res.json(data.map((recipe) => ({
    ...recipe,
    author: profileNames.get(recipe.profile_id) ?? null,
  })));
});

// POST /api/recipe -> create a row. Body: { "title": "..." }
router.post('/', async (req, res) => {
  const { title, description, ingredients, tools, time_needed, serving_size, steps, image_path } = req.body ?? {};

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title is required' });
  }
  for (const [field, value] of Object.entries({ description, ingredients, tools })) {
    if (value != null && typeof value !== 'string') {
      return res.status(400).json({ error: `${field} must be text when provided` });
    }
  }
  if (time_needed != null && typeof time_needed !== 'string') {
    return res.status(400).json({ error: 'time_needed must be text when provided' });
  }
  if (serving_size != null && typeof serving_size !== 'string') {
    return res.status(400).json({ error: 'serving_size must be text when provided' });
  }
  if (steps != null && typeof steps !== 'string') {
    return res.status(400).json({ error: 'steps must be text' });
  }
  if (image_path != null && (typeof image_path !== 'string' || image_path.length > 500)) {
    return res.status(400).json({ error: 'image_path must be a valid storage path' });
  }
  // Keep anonymous recipe creation attached to the demo profile.
  let profileId = 1;
  let authenticatedUserId = null;
  const authorization = req.get('authorization');
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

  if (accessToken) {
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    // Guests (including requests with expired or invalid tokens) use profile 1.
    if (!authError && user) {
      authenticatedUserId = user.id;
      const { data: profile, error: profileError } = await supabase
        .from('profile')
        .select('id')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      if (profileError) return res.status(500).json({ error: profileError.message });

      if (profile) {
        profileId = profile.id;
      } else {
        if (!user.email) return res.status(400).json({ error: 'Your account needs an email address' });

        const { data: newProfile, error: createProfileError } = await supabase
          .from('profile')
          .insert({ auth_user_id: user.id, email: user.email })
          .select('id')
          .single();

        if (createProfileError) return res.status(500).json({ error: createProfileError.message });
        profileId = newProfile.id;
      }
    }
  }

  if (image_path && !authenticatedUserId) {
    return res.status(400).json({ error: 'Sign in to attach a recipe picture' });
  }
  if (image_path && !image_path.startsWith('1/')) {
    return res.status(400).json({ error: 'Recipe pictures must be saved under profile 1' });
  }

  const { data, error } = await supabase
    .from('recipe')
    .insert({
      profile_id: profileId,
      title: title.trim(),
      description: description?.trim() || null,
      ingredients: ingredients?.trim() || null,
      tools: tools?.trim() || null,
      time_needed: time_needed?.trim() || null,
      serving_size: serving_size?.trim() || null,
      steps: steps?.trim() || null,
      image_path: image_path ?? null,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

export default router;
