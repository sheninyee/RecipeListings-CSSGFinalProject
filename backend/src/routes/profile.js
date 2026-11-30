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
