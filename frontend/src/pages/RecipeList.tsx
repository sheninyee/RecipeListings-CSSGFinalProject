
import { useEffect, useState } from 'react'
import { getRecipes, createRecipe, type Recipe } from '../api'
import '../App.css'
import type ViewRecipe from './ViewRecipe'

function RecipeList() {
    const [recipes, setRecipes] = useState<Recipe[]>([])
    /*const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [ingredients, setIngredients] = useState('')
    const [tools, setTools] = useState('')*/
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        getRecipes()
        .then(setRecipes)
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    }, [])

    return (
    <main className="app">
        <h1>title</h1>
        {error && <p className="error">{error}</p>}
        {loading ? (
            <p>Loading...</p>
        ) : recipes.length === 0 ? (
            <p>No recipes yet. Add one above!</p>
        ) : (
            <ul className="recipe-list">
                {recipes.map((recipe) => (
                    <li key={recipe.id}>
                        <div className="card">
                            <h2>{recipe.title}</h2>
                            <p>{recipe.description}</p>
                            <p><strong>Ingredients:</strong> {recipe.ingredients ?? 'Not specified'}</p>
                            <p><strong>Tools:</strong> {recipe.tools ?? 'Not specified'}</p>
                        </div>
                    </li>
                ))}
            </ul>
        )}
    </main>
  )
}

export default RecipeList
