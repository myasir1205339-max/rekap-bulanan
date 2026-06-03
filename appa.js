import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAikufd70q7OBaY3ayQW_0ICxYWqEjG6R8",
  authDomain: "database-ed5f1.firebaseapp.com",
  projectId: "database-ed5f1",
  storageBucket: "database-ed5f1.firebasestorage.app",
  messagingSenderId: "353946956185",
  appId: "1:353946956185:web:40d392eee326d4288ea308",
  measurementId: "G-DZCNSLCD3Q"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const transaksiRef = collection(db, "transaksi_usaha");

const form = document.getElementById("transactionForm");
const table = document.getElementById("dataTable");
const statusEl = document.getElementById("status");
const filterKategori = document.getElementById("filterKategori");
const refreshBtn = document.getElementById("refreshBtn");
const tanggalInput = document.getElementById("tanggal");

tanggalInput.valueAsDate = new Date();
let allData = [];

const rupiah = (num) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(num || 0);

function kategoriLabel(k) {
  return { modal: "Modal", hpp: "HPP", penjualan: "Penjualan", pengeluaran: "Pengeluaran" }[k] || k;
}

function updateSummary(data) {
  const total = (kategori) => data.filter(x => x.kategori === kategori).reduce((sum, x) => sum + Number(x.jumlah || 0), 0);
  const modal = total("modal");
  const hpp = total("hpp");
  const penjualan = total("penjualan");
  const pengeluaran = total("pengeluaran");
  const profit = penjualan - hpp - pengeluaran;
  const sisaModal = modal - hpp - pengeluaran + penjualan;

  document.getElementById("sumModal").textContent = rupiah(modal);
  document.getElementById("sumHpp").textContent = rupiah(hpp);
  document.getElementById("sumPenjualan").textContent = rupiah(penjualan);
  document.getElementById("sumPengeluaran").textContent = rupiah(pengeluaran);
  document.getElementById("sumProfit").textContent = rupiah(profit);
  document.getElementById("sumSisaModal").textContent = rupiah(sisaModal);
}

function renderTable() {
  const filter = filterKategori.value;
  const rows = filter === "semua" ? allData : allData.filter(x => x.kategori === filter);

  if (!rows.length) {
    table.innerHTML = `<tr><td colspan="5">Belum ada data.</td></tr>`;
    return;
  }

  table.innerHTML = rows.map(item => `
    <tr>
      <td>${item.tanggal || "-"}</td>
      <td><span class="badge ${item.kategori}">${kategoriLabel(item.kategori)}</span></td>
      <td><strong>${item.nama || "-"}</strong><br><small>${item.catatan || ""}</small></td>
      <td>${rupiah(item.jumlah)}</td>
      <td><button class="delete" data-id="${item.id}">Hapus</button></td>
    </tr>
  `).join("");
}

const q = query(transaksiRef, orderBy("tanggal", "desc"));
onSnapshot(q, (snapshot) => {
  allData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  updateSummary(allData);
  renderTable();
}, (error) => {
  table.innerHTML = `<tr><td colspan="5">Gagal memuat Firebase. Cek konfigurasi firebaseConfig dan Firestore Rules.</td></tr>`;
  console.error(error);
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.textContent = "Menyimpan...";
  try {
    await addDoc(transaksiRef, {
      tanggal: tanggalInput.value,
      nama: document.getElementById("nama").value.trim(),
      kategori: document.getElementById("kategori").value,
      jumlah: Number(document.getElementById("jumlah").value),
      catatan: document.getElementById("catatan").value.trim(),
      createdAt: serverTimestamp()
    });
    form.reset();
    tanggalInput.valueAsDate = new Date();
    statusEl.textContent = "Data berhasil disimpan.";
  } catch (err) {
    statusEl.textContent = "Gagal menyimpan. Cek koneksi/Firebase.";
    console.error(err);
  }
});

table.addEventListener("click", async (e) => {
  if (!e.target.matches(".delete")) return;
  const yakin = confirm("Hapus data ini?");
  if (!yakin) return;
  await deleteDoc(doc(db, "transaksi_usaha", e.target.dataset.id));
});

filterKategori.addEventListener("change", renderTable);
refreshBtn.addEventListener("click", () => location.reload());
