import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Appointment from './pages/Appointment'
import BerberPanel from './pages/BerberPanel'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ana Sayfa */}
        <Route path="/" element={<Home />} />
        
        {/* Giriş ve Kayıt */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Müşteri Ekranı */}
        <Route path="/randevu" element={<Appointment />} />
        
        {/* Berber Ekranı */}
        <Route path="/berber-panel" element={<BerberPanel />} />
        
      </Routes>
    </BrowserRouter>
  )
}

export default App