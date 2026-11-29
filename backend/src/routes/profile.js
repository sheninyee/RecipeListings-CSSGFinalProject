import { Router } from 'express';
import { supabase } from '../supabase.js';

const router = Router();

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
