import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Login from './pages/Login.tsx'
import CreateRecipe from './pages/CreateRecipe.tsx'
import ViewRecipe from './pages/ViewRecipe.tsx'
import RecipeList from './pages/RecipeList.tsx'
import Profile from './pages/Profile.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Login />
    <App />
    <CreateRecipe />
    <ViewRecipe />
    <RecipeList />
    <Profile />
  </StrictMode>
)
