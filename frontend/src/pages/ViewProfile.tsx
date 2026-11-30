import { useEffect, useState } from 'react'
import { ensureProfile, getProfile, getRecipes, setProfileName, type Profile, type Recipe } from '../api'
import { getRecipeImageUrl, getSupabaseClient } from '../supabase'
import { Link } from 'react-router'
import '../App.css'

function ViewProfile() {
    const [profile, setProfile] = useState<Profile | null>(null)
    const [recipes, viewRecipes] = useState<Recipe[]>([])
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [signedIn, setSignedIn] = useState<boolean | null>(null)
    const [name, setName] = useState('')
    const [savingName, setSavingName] = useState(false)

    async function handleSaveName(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmedName = name.trim()
        if (!trimmedName) {
            setError('Enter a name before saving.')
            return
        }

        setSavingName(true)
        setError(null)
        try {
            const { data: { session } } = await getSupabaseClient().auth.getSession()
            if (!session) throw new Error('Please sign in to set your profile name.')

            const result = await setProfileName(trimmedName, session.access_token)
            setProfile((current) => current ? { ...current, name: result.name } : current)
            setName('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to save your name.')
        } finally {
            setSavingName(false)
        }
    }

    useEffect(() => {
        async function loadProfile() {
            try {
                const { data, error: userError } = await getSupabaseClient().auth.getUser()
                if (userError) throw userError

                if (!data.user) {
                    setSignedIn(false)
                    return
                }

                setSignedIn(true)
                const profileRow = await ensureProfile(data.user.id)
                const profileWithStats = await getProfile(profileRow.id)
                setProfile(profileWithStats)

                const allRecipes = await getRecipes()
                viewRecipes(allRecipes.filter((recipe) => recipe.profile_id === profileRow.id))
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unable to load profile.')
            } finally {
                setLoading(false)
            }
        }

        loadProfile()
    }, [])

    return (
    <main className="app">

        {signedIn === false ? (
            <h1>Sign in to create your profile!</h1>
        ) : (
            <>
                {profile && (
                    <>
                        <h1>Your Profile</h1>
                        <div className="profile-name">
                            <h2>Name:</h2>
                            {profile.name?.trim() ? (
                                <p>{profile.name}</p>
                            ) : (
                                <form className="profile-name-form" onSubmit={handleSaveName}>
                                    <input
                                        aria-label="Name"
                                        value={name}
                                        onChange={(event) => setName(event.target.value)}
                                        placeholder="Name"
                                        maxLength={60}
                                        required
                                    />
                                    <button type="submit" disabled={savingName}>
                                        {savingName ? 'Saving...' : 'Save name'}
                                    </button>
                                </form>
                            )}
                        </div>
                        <h2>Email: {profile.email}</h2>
                        <section className="profile-stats">
                            <h2>Your Stats:</h2>
                            <p><strong>Recipes Saved:</strong> {profile.stats.recipesSaved}</p>
                            <p><strong>Recipes Created:</strong> {profile.stats.recipesCreated}</p>
                            <p><strong>Recipes Liked:</strong> {profile.stats.recipesLiked}</p>
                            <p><strong>Recipes Commented:</strong> {profile.stats.recipesCommented}</p>
                            <p><strong>Recipes Shared:</strong> {profile.stats.recipesShared}</p>
                        </section>
                    </>
                )}

        {error && <p className="error">{error}</p>}
        {loading ? (
            <p>Loading...</p>
        ) : recipes.length === 0 ? (
            <p>No recipes yet. Add one above!</p>
        ) : (
            <ul className="recipe-list">
                {recipes.map((recipe) => (
                    <li className="recipe-list-card" key={recipe.id}>
                        <Link to={`/recipes/${recipe.id}`} className="recipe-card-link">
                          <div className="recipe-detail-content">
                            <section className="recipe-detail-text">
                              <h2>{recipe.title}</h2>
                              {recipe.description && <p>{recipe.description}</p>}
                              <p><strong>Ingredients:</strong> {recipe.ingredients ?? 'Not specified'}</p>
                              <p><strong>Tools:</strong> {recipe.tools ?? 'Not specified'}</p>
                            </section>
                            {recipe.image_path && <img className="recipe-image" src={getRecipeImageUrl(recipe.image_path)} alt={recipe.title} />}
                          </div>
                        </Link>
                    </li>

                ))}
            </ul>
        )}
            </>
        )}
    </main>
  )
}

export default ViewProfile
