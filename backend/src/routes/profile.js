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

  const { data, error } = await supabase
    .from('profile')
    .upsert(
      { auth_user_id: user.id, email: user.email },
      { onConflict: 'auth_user_id' }
    )
    .select('*')
    .single();

  if (error) return res.status(500).json({ error: error.message });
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
  res.json(data);
});

export default router;
