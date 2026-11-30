import { Router } from 'express';
import { supabase } from '../supabase.js';

const router = Router();

// POST /api/profile -> create or return the profile for a Supabase Auth user
router.post('/', async (req, res) => {
  const { authUserId } = req.body ?? {};
  if (
    typeof authUserId !== 'string'
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(authUserId)
  ) {
    return res.status(400).json({ error: 'authUserId must be a UUID' });
  }

  const { data: { user }, error: authError } = await supabase.auth.admin.getUserById(authUserId);
  if (authError) return res.status(500).json({ error: authError.message });
  if (!user?.email) return res.status(404).json({ error: 'Email user not found' });

  const { data: existingProfile, error: lookupError } = await supabase
    .from('profile')
    .select('*')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (lookupError) return res.status(500).json({ error: lookupError.message });
  if (existingProfile) return res.json(existingProfile);

  const { data, error } = await supabase
    .from('profile')
    .insert({ auth_user_id: user.id, email: user.email })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      const { data: concurrentProfile, error: retryError } = await supabase
        .from('profile')
        .select('*')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      if (retryError) return res.status(500).json({ error: retryError.message });
      if (concurrentProfile) return res.json(concurrentProfile);
    }

    return res.status(500).json({ error: error.message });
  }

  res.status(201).json(data);
});

// GET /api/profile/:profileId -> fetch one profile
router.get('/:profileId', async (req, res) => {
  const profileId = Number(req.params.profileId);
  if (!Number.isInteger(profileId) || profileId <= 0) {
    return res.status(400).json({ error: 'profileId must be a positive integer' });
  }

  const { data, error } = await supabase
    .from('profile')
    .select('*')
    .eq('id', profileId)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Profile not found' });

  const { count: recipesCreated, error: recipeError } = await supabase
    .from('recipe')
    .select('id', { count: 'exact', head: true })
    .eq('profile_id', profileId)
    .is('deleted_at', null);

  if (recipeError) return res.status(500).json({ error: recipeError.message });

  res.json({
    ...data,
    stats: {
      recipesSaved: 'N/A',
      recipesCreated: recipesCreated ?? 0,
      recipesLiked: 'N/A',
      recipesCommented: 'N/A',
      recipesShared: 'N/A',
    },
  });
});

export default router;
