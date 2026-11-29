import { Link, Route, Routes } from 'react-router'
import App from './App'
import CreateRecipe from './pages/CreateRecipe'
import RecipeList from './pages/RecipeList'
import ViewProfile from './pages/ViewProfile'
import Login from './pages/Login'
import ViewRecipe from './pages/ViewRecipe'
import Signup from './pages/Signup'

function AppLayout() {
  return (
    <>
      <header className="header">
        <nav>
          <Link to="/">Home</Link>
          <Link to="/create-recipe">Create Recipe</Link>
          <Link to="/recipes">Recipe List</Link>
          <Link to="/profile">View Profile</Link>
          <Link to="/login">Login</Link>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<><Login />,
            <App />,
            <CreateRecipe />,
            <ViewRecipe />,
            <RecipeList />,
            <ViewProfile />
            </>
        } />
        <Route path="/create-recipe" element={<CreateRecipe />} />
        <Route path="/recipes" element={<RecipeList />} />
        <Route path="/profile" element={<ViewProfile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Temporary route for your current hardcoded recipe ID 9 */}
        <Route path="/view-recipe" element={<ViewRecipe />} />
      </Routes>
    </>
  )
}

export default AppLayout