"use client"

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

const Login = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLoginClick = async () => {
    if (!email || !password) {
      alert("Lütfen e-posta ve şifreyi giriniz.")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Giriş başarısız! Bilgileri kontrol et.")
      }

      const token = data.token || data.access_token
      if (!token) throw new Error("Sunucu token göndermedi!")

      // 1. Bilgileri Hafızaya Yaz
      localStorage.setItem("token", token)
      
      if (data.user) {
        localStorage.setItem("userRole", data.user.role) // Rolü kaydet (berber/customer)
        localStorage.setItem("userId", data.user.id)
        localStorage.setItem("userName", data.user.fullName)
      }

      console.log("Giriş Başarılı. Rol:", data.user?.role)
      alert("Giriş Başarılı! Yönlendiriliyorsunuz...")

      // 2. ROLE GÖRE YÖNLENDİRME (İstediğin Kısım Burası)
      if (data.user?.role === "barber" || data.user?.role === "admin") {
        // Berberse Panele Git
        navigate("/berber-panel", { replace: true })
      } else {
        // Değilse (Müşteriyse) Randevuya Git
        navigate("/randevu", { replace: true })
      }

    } catch (error) {
      console.error("Giriş Hatası:", error)
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: "400px", margin: "100px auto", padding: "30px", border: "1px solid #ccc", borderRadius: "10px", textAlign: "center" }}>
      <h2>🔐 Giriş Yap</h2>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "20px" }}>
        <div style={{ textAlign: "left" }}>
          <label style={{ fontWeight: "bold" }}>E-posta:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="mail@ornek.com"
            style={{ width: "100%", padding: "10px", marginTop: "5px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ textAlign: "left" }}>
          <label style={{ fontWeight: "bold" }}>Şifre:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="******"
            style={{ width: "100%", padding: "10px", marginTop: "5px", boxSizing: "border-box" }}
          />
        </div>

        <button
          type="button" 
          onClick={handleLoginClick}
          disabled={loading}
          style={{
            padding: "15px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "16px",
            marginTop: "10px"
          }}
        >
          {loading ? "Giriş Yapılıyor..." : "GİRİŞ YAP"}
        </button>
      </div>

      <p style={{ marginTop: "20px" }}>
        Hesabın yok mu? <Link to="/register">Kayıt Ol</Link>
      </p>
    </div>
  )
}

export default Login