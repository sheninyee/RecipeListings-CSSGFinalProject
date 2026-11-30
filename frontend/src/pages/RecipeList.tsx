import { useEffect, useState } from 'react'
import { getRecipes, type Recipe } from '../api'
import { Link } from 'react-router'
import '../App.css'
import { getRecipeImageUrl } from '../supabase'

function RecipeList() {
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
      <h1>View Recipes</h1>

        {error && <p className="error">{error}</p>}
        {loading ? (
            <p>Loading...</p>
        ) : recipes.length === 0 ? (
            <p>No recipes yet. Add your own!</p>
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
    </main>
  )
}

export default RecipeList
