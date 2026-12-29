/* INFO: This file is the main component for the React app.
It renders the Routes component into the BrowserRouter component.
It is called from the main.jsx file.
*/

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Layout />}>
          <Route index element={<Home />} />
          <Route
            path='login'
            element={(
              <ProtectedRoute guestOnly>
                <Login />
              </ProtectedRoute>
            )}
          />
          <Route
            path='register'
            element={(
              <ProtectedRoute guestOnly>
                <Register />
              </ProtectedRoute>
            )}
          />
          <Route
            path='profile'
            element={(
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            )}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
