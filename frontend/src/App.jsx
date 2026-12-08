import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Admin from './Admin.jsx'
import Hospital from './Hospital.jsx'
import HospitalRegistration from './HospitalRegistration.jsx'
import LandingPage from './pages/LandingPage.jsx'
import Login from './Login.jsx'
import Member from './Member.jsx'
import FindBlood from './FindBlood.jsx'
import Chatbot from './Chatbot.jsx'

function App() {
  const [accessToken, setAccessToken] = useState('')

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={<Login onLogin={setAccessToken} />}
        />
        <Route
          path="/admin"
          element={
            <Admin
              accessToken={accessToken}
              onTokenRefresh={setAccessToken}
            />
          }
        />
        <Route
          path="/member"
          element={<Member onTokenRefresh={setAccessToken} />}
        />
        <Route
          path="/hospital"
          element={<Hospital onTokenRefresh={setAccessToken} />}
        />
        <Route path="/find-blood" element={<FindBlood />} />
        <Route
          path="/hospital/register"
          element={<HospitalRegistration onLogin={setAccessToken} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Chatbot />
    </BrowserRouter>
  )
}

export default App
