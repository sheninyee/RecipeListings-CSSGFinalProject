import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { getRecipes, type Recipe } from '../api'
import { getRecipeImageUrl } from '../supabase'
import '../App.css'

function ViewRecipe() {
  const { id } = useParams()
  const [recipes, viewRecipes] = useState<Recipe[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getRecipes()
      .then(viewRecipes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const recipe = recipes.find((recipe) => recipe.id === Number(id))

  return (
    <main className="app">
      <h1>Recipe Details</h1>

        {error && <p className="error">{error}</p>}
        {loading ? (
            <p>Loading...</p>
        ) : recipes.length === 0 ? (
            <p>No recipes available.</p>
        ) : !recipe ? (
            <p>Cannot find the requested recipe.</p>
        ) : (
            <div className="recipe-list-card">
                <div className="recipe-detail-content">
                    <section className="recipe-detail-text">
                        <h2>{recipe.title}</h2>
                        {recipe.author != null && <p><strong>Author:</strong> {recipe.author}</p>}
                        {recipe.description && <p>{recipe.description}</p>}
                        <p><strong>Ingredients:</strong> {recipe.ingredients ?? 'Not specified'}</p>
                        <p><strong>Tools:</strong> {recipe.tools ?? 'Not specified'}</p>
                        {recipe.time_needed != null && <p><strong>Time:</strong> {recipe.time_needed}</p>}
                        {recipe.serving_size != null && <p><strong>Serves:</strong> {recipe.serving_size}</p>}
                        {recipe.steps && <p className="recipe-steps"><strong>Steps:</strong>{'\n'}{recipe.steps}</p>}
                    </section>
                    {recipe.image_path && <img className="recipe-image" src={getRecipeImageUrl(recipe.image_path)} alt={recipe.title} />}
                </div>
            </div>
        )}
    </main>
  )
}

export default ViewRecipe
