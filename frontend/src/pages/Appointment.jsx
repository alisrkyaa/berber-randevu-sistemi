"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"

const Appointment = () => {
  const navigate = useNavigate()
  
  // --- State Tanımları ---
  const [date, setDate] = useState("")
  const [loading, setLoading] = useState(false)
  
  // Veriler
  const [services, setServices] = useState([])
  const [categories, setCategories] = useState([])
  const [myAppointments, setMyAppointments] = useState([]) // Kullanıcının randevuları
  
  // Seçimler
  const [selectedCategoryId, setSelectedCategoryId] = useState("")
  const [selectedServiceId, setSelectedServiceId] = useState("")
  
  // Kullanıcı Bilgisi
  const [userName, setUserName] = useState("")
  const [currentUserId, setCurrentUserId] = useState(null)
  const [isDataLoading, setIsDataLoading] = useState(true)

  // --- Sayfa Yüklenirken Çalışacaklar ---
  useEffect(() => {
    const token = localStorage.getItem("token")
    const name = localStorage.getItem("userName")
    const uId = localStorage.getItem("userId")
    
    if (!token) {
      navigate("/login")
      return
    }

    setUserName(name || "Değerli Müşterimiz")
    setCurrentUserId(Number(uId))
    
    const loadData = async () => {
        setIsDataLoading(true)
        await Promise.all([
            fetchCategories(token), 
            fetchServices(token),
            fetchMyAppointments(token, uId) // Randevuları da çekiyoruz
        ])
        setIsDataLoading(false)
    }

    loadData()
  }, [navigate])

  // 1. Kategorileri Çek
  const fetchCategories = async (token) => {
    try {
      const response = await fetch("http://localhost:3000/categories", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (response.ok) setCategories(await response.json())
    } catch (error) { console.error("Kategori hatası:", error) }
  }

  // 2. Servisleri Çek
  const fetchServices = async (token) => {
    try {
      const response = await fetch("http://localhost:3000/services", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (response.ok) setServices(await response.json())
    } catch (error) { console.error("Servis hatası:", error) }
  }

  // 3. Kullanıcının Randevularını Çek (YENİ EKLENDİ)
  const fetchMyAppointments = async (token, userId) => {
    try {
      const response = await fetch("http://localhost:3000/appointments", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (response.ok) {
        const allAppointments = await response.json()
        // Sadece bu kullanıcıya ait olanları filtrele (Backend filtresi yoksa)
        const myApps = allAppointments.filter(app => app.user?.id == userId)
        // Tarihe göre sırala (En yeni en üstte)
        myApps.sort((a, b) => new Date(b.date) - new Date(a.date))
        setMyAppointments(myApps)
      }
    } catch (error) { console.error("Randevu geçmişi hatası:", error) }
  }

  // --- Olay İşleyiciler ---

  const handleCategoryChange = (e) => {
    setSelectedCategoryId(e.target.value)
    setSelectedServiceId("") 
  }

  const filteredServices = services.filter(service => {
    const catId = service.category?.id || service.categoryId; 
    return catId == selectedCategoryId;
  })

  const handleFinalSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const token = localStorage.getItem("token")

    if (!token) {
      navigate("/login")
      return
    }

    try {
      const response = await fetch("http://localhost:3000/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: Number(currentUserId),
          serviceId: Number(selectedServiceId),
          date: date,
          status: "pending",
        }),
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.message || "Randevu oluşturulamadı!")
      }

      alert("🎉 Randevunuz başarıyla oluşturuldu!")
      
      // Formu temizle ve listeyi güncelle
      setDate("")
      setSelectedServiceId("")
      setSelectedCategoryId("")
      fetchMyAppointments(token, currentUserId) // Listeyi yenile

    } catch (error) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    if(confirm("Çıkış yapmak istiyor musunuz?")) {
        localStorage.clear()
        navigate("/login")
    }
  }

  if (isDataLoading) {
    return <div style={{textAlign: "center", marginTop: "50px", color: "#666"}}>Veriler yükleniyor...</div>
  }

  return (
    <div style={styles.container}>
      <div style={styles.mainWrapper}>
        
        {/* --- SOL TARA: Randevu Formu --- */}
        <div style={styles.card}>
          <div style={styles.header}>
            <div>
              <h2 style={styles.title}>📅 Randevu Planla</h2>
              <p style={styles.subtitle}>Hoş geldin, <span style={{color: "#4F46E5", fontWeight: "bold"}}>{userName}</span></p>
            </div>
          </div>

          <form onSubmit={handleFinalSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>1. İşlem Kategorisi</label>
              <select value={selectedCategoryId} onChange={handleCategoryChange} style={styles.select} required>
                <option value="">Kategori Seçiniz</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>2. Hizmet Seçimi</label>
              <select 
                value={selectedServiceId} 
                onChange={(e) => setSelectedServiceId(e.target.value)} 
                style={selectedCategoryId ? styles.select : styles.selectDisabled} 
                required 
                disabled={!selectedCategoryId}
              >
                <option value="">{selectedCategoryId ? "Hizmet Seçiniz" : "Önce Kategori Seçmelisiniz"}</option>
                {filteredServices.map((service) => (
                  <option key={service.id} value={service.id}>{service.name} — {service.price}₺ ({service.duration} dk)</option>
                ))}
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>3. Tarih ve Saat</label>
              <input type="datetime-local" required value={date} onChange={(e) => setDate(e.target.value)} style={styles.input} />
            </div>

            {selectedServiceId && date && (
              <div style={styles.summaryBox}>
                  <p style={{margin: 0, fontSize: '14px'}}>
                      ✅ <strong>İşlem:</strong> {services.find(s => s.id == selectedServiceId)?.name} <br/>
                      💰 <strong>Tutar:</strong> {services.find(s => s.id == selectedServiceId)?.price}₺ <br/>
                      🕒 <strong>Tarih:</strong> {new Date(date).toLocaleString('tr-TR')}
                  </p>
              </div>
            )}

            <button type="submit" disabled={loading} style={loading ? styles.buttonDisabled : styles.button}>
              {loading ? "Oluşturuluyor..." : "Randevuyu Onayla 🚀"}
            </button>
          </form>
        </div>

        {/* --- SAĞ TARAF: Randevularım Listesi --- */}
        <div style={styles.card}>
          <div style={styles.header}>
            <h2 style={styles.title}>📋 Randevularım</h2>
            <button onClick={handleLogout} style={styles.logoutBtn}>Çıkış</button>
          </div>

          <div style={styles.listContainer}>
            {myAppointments.length === 0 ? (
                <div style={{textAlign: "center", padding: "20px", color: "#9CA3AF"}}>
                    <span style={{fontSize: "40px", display: "block", marginBottom: "10px"}}>📭</span>
                    Henüz bir randevunuz bulunmuyor.
                </div>
            ) : (
                myAppointments.map((app) => (
                    <div key={app.id} style={styles.appointmentItem}>
                        <div style={{flex: 1}}>
                            <div style={{fontSize: "14px", fontWeight: "bold", color: "#111827"}}>
                                {new Date(app.date).toLocaleDateString("tr-TR", { day: 'numeric', month: 'long', year: 'numeric' })}
                            </div>
                            <div style={{fontSize: "20px", fontWeight: "800", color: "#4F46E5", marginTop: "2px"}}>
                                {new Date(app.date).toLocaleTimeString("tr-TR", { hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <div style={{fontSize: "14px", color: "#4B5563", marginTop: "4px"}}>
                                ✂️ {app.services && app.services.length > 0 ? app.services[0].name : "Hizmet Bilgisi Yok"}
                            </div>
                        </div>
                        <div>
                            <StatusBadge status={app.status} />
                        </div>
                    </div>
                ))
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

// --- Yardımcı Bileşen: Durum Rozeti ---
const StatusBadge = ({ status }) => {
    const styles = {
      pending: { bg: "#FEF3C7", text: "#92400E", label: "Bekliyor" },
      confirmed: { bg: "#D1FAE5", text: "#065F46", label: "Onaylandı" },
      completed: { bg: "#DBEAFE", text: "#1E40AF", label: "Tamamlandı" },
      cancelled: { bg: "#FEE2E2", text: "#991B1B", label: "İptal" },
    };
    const current = styles[status] || { bg: "#F3F4F6", text: "#374151", label: status };
  
    return (
      <span style={{
        backgroundColor: current.bg,
        color: current.text,
        padding: "6px 12px",
        borderRadius: "99px",
        fontSize: "12px",
        fontWeight: "bold",
        textTransform: "uppercase"
      }}>
        {current.label}
      </span>
    );
};

// --- STİLLER ---
const styles = {
  container: { 
    minHeight: "100vh", 
    backgroundColor: "#F3F4F6", 
    padding: "40px 20px",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start" // Yukarı yaslı olsun
  },
  mainWrapper: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", // Responsive: Yan yana veya alt alta
    gap: "30px",
    width: "100%",
    maxWidth: "1100px", // Çok geniş ekranlarda dağılmasın
  },
  card: { 
    background: "white", 
    padding: "30px", 
    borderRadius: "20px", 
    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)", 
    height: "fit-content" // İçeriği kadar yer kaplasın
  },
  header: { 
    display: "flex", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: "25px", 
    paddingBottom: "15px", 
    borderBottom: "2px solid #F3F4F6" 
  },
  title: { margin: 0, color: "#111827", fontSize: "22px", fontWeight: "800" },
  subtitle: { margin: "5px 0 0 0", color: "#6B7280", fontSize: "14px" },
  
  // Form Stilleri
  form: { display: "flex", flexDirection: "column", gap: "20px" },
  inputGroup: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "13px", fontWeight: "700", color: "#374151" },
  select: { padding: "12px", borderRadius: "10px", border: "1px solid #D1D5DB", outline: "none", width: "100%" },
  selectDisabled: { padding: "12px", borderRadius: "10px", border: "1px solid #E5E7EB", backgroundColor: "#F9FAFB", color: "#9CA3AF", width: "100%" },
  input: { padding: "12px", borderRadius: "10px", border: "1px solid #D1D5DB", outline: "none", width: "100%" },
  
  // Butonlar
  button: { padding: "14px", backgroundColor: "#4F46E5", color: "white", border: "none", borderRadius: "12px", fontSize: "15px", fontWeight: "700", cursor: "pointer", transition: "0.2s" },
  buttonDisabled: { padding: "14px", backgroundColor: "#9CA3AF", color: "white", border: "none", borderRadius: "12px", cursor: "wait" },
  logoutBtn: { background: "#FEF2F2", color: "#EF4444", border: "1px solid #FECACA", padding: "6px 12px", borderRadius: "8px", fontWeight: "600", cursor: "pointer", fontSize: "12px" },
  summaryBox: { backgroundColor: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: "10px", padding: "15px", color: "#1E40AF" },

  // Liste Stilleri
  listContainer: { display: "flex", flexDirection: "column", gap: "15px", maxHeight: "600px", overflowY: "auto" },
  appointmentItem: { 
    display: "flex", 
    justifyContent: "space-between", 
    alignItems: "center", 
    padding: "15px", 
    border: "1px solid #E5E7EB", 
    borderRadius: "12px", 
    backgroundColor: "#F9FAFB",
    transition: "transform 0.2s",
  }
}

export default Appointment