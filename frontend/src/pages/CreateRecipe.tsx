import { useEffect, useRef, useState } from 'react'
import { getRecipes, createRecipe, type Recipe } from '../api'
import { getSupabaseClient } from '../supabase'
import '../App.css'

function CreateRecipe() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [tools, setTools] = useState('')
  const [timeNeeded, setTimeNeeded] = useState('')
  const [servingSize, setServingSize] = useState('')
  const [steps, setSteps] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const imageInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getRecipes()
      .then(setRecipes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    let uploadedImagePath: string | null = null
    try {
      const { data: { session } } = await getSupabaseClient().auth.getSession()
      if (imageFile && session) {
        const extension = imageFile.type === 'image/jpeg' ? 'jpg' : imageFile.type.split('/')[1]
        uploadedImagePath = `1/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await getSupabaseClient()
          .storage
          .from('recipe-images')
          .upload(uploadedImagePath, imageFile, {
            contentType: imageFile.type,
            cacheControl: '3600',
            upsert: false,
          })
        if (uploadError) throw uploadError
      }

      const created = await createRecipe({
        title,
        description: description || undefined,
        ingredients: ingredients || undefined,
        tools: tools || undefined,
        time_needed: timeNeeded.trim() || undefined,
        serving_size: servingSize.trim() || undefined,
        steps: steps || undefined,
        image_path: uploadedImagePath ?? undefined,
      }, session?.access_token)
      setRecipes((prev) => [created, ...prev])
      setTitle('')
      setDescription('')
      setIngredients('')
      setTools('')
      setTimeNeeded('')
      setServingSize('')
      setSteps('')
      setImageFile(null)
      if (imageInput.current) imageInput.current.value = ''
      setError(null)
      setMessage(imageFile && !session
        ? 'Recipe created without a picture. Sign in to add pictures.'
        : 'Recipe created.')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <main className="app">
      <h1>Create a New Recipe</h1>

      <form onSubmit={handleSubmit} className="create-recipe-form">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New recipe name"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="New recipe description (optional)"
        />
        <textarea
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="Ingredients needed (optional)"
        />
        <textarea
          value={tools}
          onChange={(e) => setTools(e.target.value)}
          placeholder="Tools needed (optional)"
        />
        <input
          type="text"
          value={timeNeeded}
          onChange={(e) => setTimeNeeded(e.target.value)}
          placeholder="Time needed (optional)"
        />
        <input
          type="text"
          value={servingSize}
          onChange={(e) => setServingSize(e.target.value)}
          placeholder="Serving size (optional)"
        />
        <textarea
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
          placeholder="Step-by-step instructions, one step per line (optional)"
        />
        <label htmlFor="recipe-picture">Recipe picture (optional)</label>
        <input
          ref={imageInput}
          id="recipe-picture"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const selectedFile = e.target.files?.[0] ?? null
            if (selectedFile && !['image/jpeg', 'image/png', 'image/webp'].includes(selectedFile.type)) {
              setError('Choose a JPEG, PNG, or WebP image.')
              e.target.value = ''
              setImageFile(null)
              return
            }
            if (selectedFile && selectedFile.size > 5 * 1024 * 1024) {
              setError('Choose an image smaller than 5 MB.')
              e.target.value = ''
              setImageFile(null)
              return
            }
            setError(null)
            setMessage(null)
            setImageFile(selectedFile)
          }}
        />

        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}
      {message && <p role="status">{message}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : recipes.length === 0 ? (
        <p>No recipes yet. Add one now!</p>
      ) : (
        <ul className="example-list">
          {recipes.map((recipe) => (
            <li key={recipe.id}>{recipe.title}</li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default CreateRecipe
