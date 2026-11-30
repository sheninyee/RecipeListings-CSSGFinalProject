import { useEffect, useState } from 'react'
import {getProfile, getRecipes, type Profile, type Recipe} from '../api'
import '../App.css'

function ViewProfile() {
    const [profile, setProfile] = useState<Profile | null>(null)
    const [recipes, viewRecipes] = useState<Recipe[]>([])
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const profileId = 1; // Replace with actual profile ID

    useEffect(() => {
        getProfile(profileId)
            .then(setProfile)
            .catch((err) => setError(err.message));

        getRecipes()
            .then(viewRecipes)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    return (
    <main className="app">

        {profile && (
            <>
                <h1>Name: {profile.name}</h1>
                <h1>Email: {profile.email}</h1>
                <h1>Your Stats:</h1>
                <p><strong>Recipes Saved:</strong> {profile.stats.recipesSaved}</p>
                <p><strong>Recipes Created:</strong> {profile.stats.recipesCreated}</p>
                <p><strong>Recipes Liked:</strong> {profile.stats.recipesLiked}</p>
                <p><strong>Recipes Commented:</strong> {profile.stats.recipesCommented}</p>
                <p><strong>Recipes Shared:</strong> {profile.stats.recipesShared}</p>
            </>
        )}  
        
        {error && <p className="error">{error}</p>}
        {loading ? (
            <p>Loading...</p>
        ) : recipes.length === 0 ? (
            <p>No recipes yet. Add one above!</p>
        ) : (
            <ul className="recipe-list-card">
                {recipes.map((recipe) => (
                    <li key={recipe.id}>
                        <h2>{recipe.title}</h2>
                        <p>{recipe.description}</p>
                        <p><strong>Ingredients:</strong> {recipe.ingredients ?? 'Not specified'}</p>
                        <p><strong>Tools:</strong> {recipe.tools ?? 'Not specified'}</p>
                    </li>
                ))}
            </ul>
        )}
    </main>
  )
}

export default ViewProfile
