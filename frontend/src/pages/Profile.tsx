import { useEffect, useState } from 'react'
import { getRecipes, type Recipe } from '../api'
import '../App.css'

function Profile() {
    const [recipes, viewRecipes] = useState<Recipe[]>([])
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
    getRecipes()
      .then(viewRecipes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
    }, [])

    return (
    <main className="app">

        <h1>Your Name</h1>
        <h1>Your Email</h1>
        <h1>Your Stats</h1>
        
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

export default Profile
