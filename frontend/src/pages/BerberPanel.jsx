import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const BerberPanel = () => {
  const navigate = useNavigate();

  // --- State Tanımları ---
  const [activeTab, setActiveTab] = useState("appointments"); // 'appointments' veya 'services'
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState("");

  // Hizmet Modal State'leri
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null); // Düzenlenen hizmet (yoksa null)
  const [formData, setFormData] = useState({ name: "", price: "", duration: "", categoryId: "" });

  // 1. GÜVENLİK ve BAŞLANGIÇ VERİLERİ
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("userRole");
    const name = localStorage.getItem("userName");

    if (!token) {
      navigate("/login");
      return;
    }

    if (role !== "barber" && role !== "admin") {
      alert("Bu panele sadece yetkili personel girebilir!");
      navigate("/randevu");
      return;
    }

    setUserName(name || "Yetkili");
    setUserRole(role);

    // Verileri Çek
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchAppointments(token),
        fetchServices(token),
        fetchCategories(token)
      ]);
      setLoading(false);
    };
    loadData();
  }, [navigate]);

  // --- VERİ ÇEKME FONKSİYONLARI ---

  const fetchAppointments = async (token) => {
    try {
      const res = await fetch("http://localhost:3000/appointments", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) setAppointments(await res.json());
    } catch (err) { console.error("Randevu hatası:", err); }
  };

  const fetchServices = async (token) => {
    try {
      const res = await fetch("http://localhost:3000/services", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) setServices(await res.json());
    } catch (err) { console.error("Hizmet hatası:", err); }
  };

  const fetchCategories = async (token) => {
    try {
      const res = await fetch("http://localhost:3000/categories", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) setCategories(await res.json());
    } catch (err) { console.error("Kategori hatası:", err); }
  };

  // --- RANDEVU İŞLEMLERİ ---

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    const oldAppointments = [...appointments];
    setAppointments((prev) =>
      prev.map((app) => app.id === appointmentId ? { ...app, status: newStatus } : app)
    );

    try {
      const res = await fetch(`http://localhost:3000/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Güncelleme başarısız");
      fetchAppointments(localStorage.getItem("token"));
    } catch (error) {
      alert("Hata: " + error.message);
      setAppointments(oldAppointments);
    }
  };

  // --- HİZMET YÖNETİMİ İŞLEMLERİ ---

  const handleOpenModal = (service = null) => {
    if (service) {
      // Düzenleme Modu
      setEditingService(service);
      setFormData({
        name: service.name,
        price: service.price,
        duration: service.duration,
        categoryId: service.category?.id || service.categoryId || ""
      });
    } else {
      // Yeni Ekleme Modu
      setEditingService(null);
      setFormData({ name: "", price: "", duration: "", categoryId: "" });
    }
    setShowModal(true);
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm("Bu hizmeti silmek istediğinize emin misiniz?")) return;

    try {
      const res = await fetch(`http://localhost:3000/services/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      });
      if (!res.ok) throw new Error("Silme başarısız");
      
      alert("Hizmet silindi!");
      fetchServices(localStorage.getItem("token"));
    } catch (error) {
      alert("Hata: " + error.message);
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const method = editingService ? "PATCH" : "POST";
    const url = editingService 
      ? `http://localhost:3000/services/${editingService.id}` 
      : "http://localhost:3000/services";

    try {
      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          duration: Number(formData.duration),
          categoryId: Number(formData.categoryId)
        })
      });

      if (!res.ok) throw new Error("İşlem başarısız");

      alert(editingService ? "Hizmet güncellendi!" : "Yeni hizmet eklendi!");
      setShowModal(false);
      fetchServices(token);
    } catch (error) {
      alert("Hata: " + error.message);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Çıkış yapmak istediğinize emin misiniz?")) {
      localStorage.clear();
      navigate("/login");
    }
  };

  if (loading) return <div style={{textAlign: "center", marginTop: "50px", color: "#666"}}>Veriler yükleniyor...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        
        {/* HEADER */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>✂️ {userRole === "admin" ? "Yönetici" : "Berber"} Paneli</h2>
            <p style={styles.subtitle}>Hoş geldin, <span style={{ color: "#4F46E5", fontWeight: "bold" }}>{userName}</span>.</p>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>Çıkış Yap</button>
        </div>

        {/* TAB NAVIGATION */}
        <div style={styles.tabContainer}>
          <button 
            style={activeTab === "appointments" ? styles.activeTab : styles.tab} 
            onClick={() => setActiveTab("appointments")}
          >
            📅 Randevular
          </button>
          <button 
            style={activeTab === "services" ? styles.activeTab : styles.tab} 
            onClick={() => setActiveTab("services")}
          >
            🛠️ Hizmet Yönetimi
          </button>
        </div>

        {/* --- TAB 1: RANDEVULAR --- */}
        {activeTab === "appointments" && (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Saat</th>
                  <th style={styles.th}>Müşteri</th>
                  <th style={styles.th}>Hizmet</th>
                  <th style={styles.th}>Durum</th>
                  <th style={styles.th}>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length > 0 ? (
                  appointments.map((app) => (
                    <tr key={app.id} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={{ fontSize: "13px", color: "#6B7280" }}>{new Date(app.date).toLocaleDateString("tr-TR", { day: 'numeric', month: 'long' })}</div>
                        <div style={{ fontSize: "16px", fontWeight: "bold", color: "#111827" }}>{new Date(app.date).toLocaleTimeString("tr-TR", { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td style={styles.td}>
                        <div style={{ fontWeight: "600", color: "#111827" }}>{app.user?.fullName || "Bilinmiyor"}</div>
                        <div style={{ fontSize: "12px", color: "#9CA3AF" }}>{app.user?.email}</div>
                      </td>
                      <td style={styles.td}>
                        <span style={{ color: "#374151", fontWeight: "500" }}>{app.services && app.services.length > 0 ? app.services[0].name : (app.service?.name || "Hizmet Yok")}</span>
                      </td>
                      <td style={styles.td}><StatusBadge status={app.status} /></td>
                      <td style={styles.td}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          {app.status === "pending" && (
                            <>
                              <ActionButton onClick={() => updateAppointmentStatus(app.id, "confirmed")} color="green" label="Onayla" />
                              <ActionButton onClick={() => updateAppointmentStatus(app.id, "cancelled")} color="red" label="Reddet" />
                            </>
                          )}
                          {app.status === "confirmed" && (
                            <>
                              <ActionButton onClick={() => updateAppointmentStatus(app.id, "completed")} color="blue" label="Tamamla" />
                              <ActionButton onClick={() => updateAppointmentStatus(app.id, "cancelled")} color="red" label="İptal" />
                            </>
                          )}
                          {app.status === "completed" && <span style={{ color: "#059669", fontWeight: "bold", fontSize: "14px" }}>✅ Bitti</span>}
                          {app.status === "cancelled" && <span style={{ color: "#DC2626", fontWeight: "bold", fontSize: "14px" }}>❌ İptal</span>}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="5" style={{ padding: "40px", textAlign: "center", color: "#9CA3AF" }}>📭 Randevu yok.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* --- TAB 2: HİZMET YÖNETİMİ --- */}
        {activeTab === "services" && (
          <div>
            <div style={{display: 'flex', justifyContent: 'flex-end', marginBottom: '20px'}}>
              <button onClick={() => handleOpenModal()} style={styles.addBtn}>+ Yeni Hizmet Ekle</button>
            </div>
            
            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Hizmet Adı</th>
                    <th style={styles.th}>Kategori</th>
                    <th style={styles.th}>Süre (Dk)</th>
                    <th style={styles.th}>Fiyat</th>
                    <th style={styles.th}>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((svc) => (
                    <tr key={svc.id} style={styles.tr}>
                      <td style={styles.td}><span style={{fontWeight: 'bold', color: '#111827'}}>{svc.name}</span></td>
                      <td style={styles.td}><span style={{backgroundColor: '#EFF6FF', color: '#1D4ED8', padding: '4px 8px', borderRadius: '6px', fontSize: '12px'}}>{svc.category?.name || "Genel"}</span></td>
                      <td style={styles.td}>{svc.duration} dk</td>
                      <td style={styles.td}><span style={{color: '#059669', fontWeight: 'bold'}}>{svc.price} ₺</span></td>
                      <td style={styles.td}>
                        <div style={{display: 'flex', gap: '10px'}}>
                          <button onClick={() => handleOpenModal(svc)} style={{...styles.actionBtn, color: '#2563EB'}}>Düzenle</button>
                          <button onClick={() => handleDeleteService(svc.id)} style={{...styles.actionBtn, color: '#DC2626'}}>Sil</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- MODAL (HİZMET EKLE/DÜZENLE) --- */}
        {showModal && (
          <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
              <h3 style={styles.modalTitle}>{editingService ? "Hizmeti Düzenle" : "Yeni Hizmet Ekle"}</h3>
              <form onSubmit={handleSaveService} style={styles.form}>
                
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Hizmet Adı</label>
                  <input required type="text" value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} style={styles.input} />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Kategori</label>
                  <select required value={formData.categoryId} onChange={(e)=>setFormData({...formData, categoryId: e.target.value})} style={styles.select}>
                    <option value="">Seçiniz</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div style={{display: 'flex', gap: '15px'}}>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Fiyat (₺)</label>
                    <input required type="number" value={formData.price} onChange={(e)=>setFormData({...formData, price: e.target.value})} style={styles.input} />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Süre (Dk)</label>
                    <input required type="number" value={formData.duration} onChange={(e)=>setFormData({...formData, duration: e.target.value})} style={styles.input} />
                  </div>
                </div>

                <div style={{display: 'flex', gap: '10px', marginTop: '20px'}}>
                  <button type="button" onClick={() => setShowModal(false)} style={styles.cancelBtn}>İptal</button>
                  <button type="submit" style={styles.saveBtn}>Kaydet</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

// --- STYLES ---
const styles = {
  container: { display: "flex", justifyContent: "center", alignItems: "flex-start", minHeight: "100vh", backgroundColor: "#F3F4F6", padding: "40px 20px" },
  card: { background: "white", padding: "40px", borderRadius: "20px", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)", width: "100%", maxWidth: "1000px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  title: { margin: 0, color: "#111827", fontSize: "24px", fontWeight: "800", letterSpacing: "-0.5px" },
  subtitle: { margin: "5px 0 0 0", color: "#6B7280", fontSize: "14px" },
  logoutBtn: { background: "#FEF2F2", color: "#EF4444", border: "1px solid #FECACA", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer", fontSize: "13px" },
  
  // Tabs
  tabContainer: { display: "flex", borderBottom: "2px solid #E5E7EB", marginBottom: "30px" },
  tab: { padding: "10px 20px", border: "none", background: "none", color: "#6B7280", cursor: "pointer", fontSize: "15px", fontWeight: "600" },
  activeTab: { padding: "10px 20px", borderBottom: "2px solid #4F46E5", background: "none", color: "#4F46E5", cursor: "pointer", fontSize: "15px", fontWeight: "600", marginBottom: "-2px" },

  // Table
  tableContainer: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: "600px" },
  th: { textAlign: "left", padding: "16px", color: "#6B7280", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", borderBottom: "2px solid #F3F4F6" },
  tr: { borderBottom: "1px solid #F3F4F6" },
  td: { padding: "16px", verticalAlign: "middle" },

  // Buttons
  addBtn: { backgroundColor: "#4F46E5", color: "white", padding: "10px 20px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "600" },
  actionBtn: { background: "none", border: "none", cursor: "pointer", fontSize: "14px", fontWeight: "600", textDecoration: "underline" },

  // Modal
  modalOverlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
  modalContent: { backgroundColor: "white", padding: "30px", borderRadius: "16px", width: "100%", maxWidth: "400px", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" },
  modalTitle: { margin: "0 0 20px 0", fontSize: "20px", fontWeight: "700", color: "#111827" },
  form: { display: "flex", flexDirection: "column", gap: "15px" },
  inputGroup: { display: "flex", flexDirection: "column", gap: "5px", flex: 1 },
  label: { fontSize: "13px", fontWeight: "600", color: "#374151" },
  input: { padding: "10px", borderRadius: "8px", border: "1px solid #D1D5DB", outline: "none", fontSize: "14px" },
  select: { padding: "10px", borderRadius: "8px", border: "1px solid #D1D5DB", outline: "none", fontSize: "14px", backgroundColor: "white" },
  saveBtn: { flex: 1, padding: "10px", backgroundColor: "#4F46E5", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" },
  cancelBtn: { flex: 1, padding: "10px", backgroundColor: "#F3F4F6", color: "#374151", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }
};

// --- Alt Bileşenler (Değişmedi) ---
const StatusBadge = ({ status }) => {
  const styles = {
    pending: { backgroundColor: "#FEF3C7", color: "#92400E" },
    confirmed: { backgroundColor: "#D1FAE5", color: "#065F46" },
    completed: { backgroundColor: "#DBEAFE", color: "#1E40AF" },
    cancelled: { backgroundColor: "#FEE2E2", color: "#991B1B" },
  };
  const labels = { pending: "Bekliyor", confirmed: "Onaylandı", completed: "Tamamlandı", cancelled: "İptal" };
  const style = styles[status] || { backgroundColor: "#F3F4F6", color: "#374151" };
  return <span style={{ ...style, padding: "4px 10px", borderRadius: "99px", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>{labels[status] || status}</span>;
};

const ActionButton = ({ onClick, color, label }) => {
  const bgColors = { green: "#10B981", red: "#EF4444", blue: "#3B82F6" };
  return (
    <button onClick={onClick} style={{ backgroundColor: bgColors[color], color: "white", border: "none", padding: "6px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}>{label}</button>
  );
};

export default BerberPanel;