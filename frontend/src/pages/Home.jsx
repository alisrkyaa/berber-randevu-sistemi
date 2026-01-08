"use client"

import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

const Home = () => {
  const navigate = useNavigate()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // Hafızayı kontrol et
    const token = localStorage.getItem("token")
    const role = localStorage.getItem("userRole")

    // Eğer giriş yapmışsa direkt yönlendir
    if (token && role) {
      if (role === "barber" || role === "admin") {
        navigate("/berber-panel", { replace: true })
      } else {
        navigate("/randevu", { replace: true })
      }
    }
    
    // Giriş yapmamışsa sayfayı göster
    setIsChecking(false)
  }, [navigate])

  if (isChecking) {
    // Çok kısa süreceği için boş dönebiliriz veya loading diyebiliriz
    return null 
  }

  return (
    <div style={{ textAlign: "center", marginTop: "80px", fontFamily: "Arial", padding: "20px" }}>
      <h1 style={{ fontSize: "48px", marginBottom: "20px" }}>💈 Berber Randevu Sistemi</h1>
      <p style={{ fontSize: "18px", color: "#666", marginBottom: "40px" }}>
        Hızlı ve kolay randevu için lütfen giriş yapın veya kayıt olun.
      </p>

      <div style={{ display: "flex", gap: "20px", justifyContent: "center", marginTop: "30px", flexWrap: "wrap" }}>
        <Link to="/login" style={{ textDecoration: "none" }}>
          <button style={styles.loginBtn}>🔐 Giriş Yap</button>
        </Link>

        <Link to="/register" style={{ textDecoration: "none" }}>
          <button style={styles.registerBtn}>📝 Kayıt Ol</button>
        </Link>
      </div>
      
      {/* Alt Bilgi Kutuları */}
      <div style={styles.infoContainer}>
        <div style={styles.infoBox}>
          <h3>👤 Müşteriler</h3>
          <p>Hızlıca randevu alın</p>
        </div>
        <div style={styles.infoBox}>
          <h3>✂️ Berberler</h3>
          <p>Randevularınızı yönetin</p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  loginBtn: { padding: "15px 40px", fontSize: "18px", cursor: "pointer", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold", transition: "0.3s" },
  registerBtn: { padding: "15px 40px", fontSize: "18px", cursor: "pointer", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold", transition: "0.3s" },
  infoContainer: { marginTop: "60px", display: "flex", justifyContent: "center", gap: "20px", flexWrap: "wrap" },
  infoBox: { padding: "20px", border: "1px solid #ddd", borderRadius: "8px", backgroundColor: "#f9f9f9", minWidth: "200px" }
}

export default Home