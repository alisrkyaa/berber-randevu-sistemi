"use client"

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

const Register = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    role: "customer",
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("http://localhost:3000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Kayıt sırasında bir hata oluştu!")
      }

      alert("Kayıt Başarılı! Giriş yapabilirsiniz.")
      navigate("/login")
    } catch (error) {
      alert("Hata: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "50px auto",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>📝 Yeni Kayıt</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input
          type="text"
          name="fullName"
          placeholder="Ad Soyad"
          required
          onChange={handleChange}
          style={{ padding: "12px", border: "1px solid #ddd", borderRadius: "4px" }}
        />
        <input
          type="email"
          name="email"
          placeholder="E-posta Adresi"
          required
          onChange={handleChange}
          style={{ padding: "12px", border: "1px solid #ddd", borderRadius: "4px" }}
        />
        <input
          type="password"
          name="password"
          placeholder="Şifre (min. 6 karakter)"
          required
          minLength={6}
          onChange={handleChange}
          style={{ padding: "12px", border: "1px solid #ddd", borderRadius: "4px" }}
        />
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Hesap Türü:</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            style={{ padding: "12px", width: "100%", border: "1px solid #ddd", borderRadius: "4px" }}
          >
            <option value="customer">👤 Müşteri (Randevu Alacak)</option>
            <option value="berber">✂️ Berber (Panel Görecek)</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "12px",
            background: loading ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            cursor: loading ? "not-allowed" : "pointer",
            borderRadius: "4px",
            fontWeight: "bold",
          }}
        >
          {loading ? "Kayıt Oluyor..." : "Kayıt Ol"}
        </button>
      </form>
      <p style={{ textAlign: "center", marginTop: "15px" }}>
        Zaten hesabın var mı?{" "}
        <Link to="/login" style={{ color: "#007bff", textDecoration: "none" }}>
          Giriş Yap
        </Link>
      </p>
    </div>
  )
}

export default Register