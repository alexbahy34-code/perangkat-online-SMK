# 📦 Panduan Deployment SIAP

Panduan lengkap untuk deploy aplikasi SIAP dari awal hingga online.

## 📝 Checklist Persiapan

- [ ] Akun Google aktif
- [ ] Browser modern (Chrome/Firefox/Edge)
- [ ] Koneksi internet stabil
- [ ] Data guru dan mata pelajaran siap

## 🎯 Langkah-Langkah Deployment

### STEP 1: Setup Google Sheets (Database)

1. **Buat Spreadsheet Baru**
   - Buka: https://sheets.google.com
   - Klik: **Blank** atau **+ Blank Spreadsheet**
   - Rename: "Database SIAP - RPP"

2. **Setup Sheet RPP**
   - Klik tab sheet di bawah, rename menjadi: `RPP`
   - Di baris 1, masukkan header berikut:
     ```
     A1: Judul RPP
     B1: Mata Pelajaran
     C1: Kelas
     D1: Program Keahlian
     E1: Nama Guru
     F1: Tanggal Upload
     G1: Jumlah Download
     H1: Link RPP
     ```
   - Format header: **Bold**, background biru muda

3. **Catat Spreadsheet ID**
   - Lihat URL spreadsheet, contoh:
     ```
     https://docs.google.com/spreadsheets/d/1mPi12rwMGr2b2khtRAncbsc99ddlMGm3nSu8bmGSXiQ/edit
     ```
   - Copy bagian setelah `/d/` dan sebelum `/edit`:
     ```
     1mPi12rwMGr2b2khtRAncbsc99ddlMGm3nSu8bmGSXiQ
     ```
   - Simpan ID ini, akan digunakan nanti

### STEP 2: Setup Google Apps Script

1. **Buat Project Apps Script**
   - Buka: https://script.google.com
   - Klik: **New Project**
   - Rename project: "SIAP - RPP Manager"

2. **Buat File Code.gs**
   - File `Code.gs` sudah otomatis dibuat
   - Hapus isi default
   - Copy paste seluruh kode dari file `code.gs` di repository ini
   - **PENTING**: Ganti Spreadsheet ID di baris yang ada tulisan:
     ```javascript
     SpreadsheetApp.openById('GANTI_DENGAN_ID_ANDA')
     ```
     Ganti dengan ID yang dicatat di STEP 1

3. **Buat File index.html**
   - Klik: **+** (Add a file)
   - Pilih: **HTML**
   - Nama: `index` (tanpa .html)
   - Copy paste seluruh kode dari file `index.html` di repository

4. **Save Project**
   - Klik icon **💾 Save** atau `Ctrl+S`
   - Tunggu sampai ada notifikasi "Saved"

### STEP 3: Deploy Web App (Pertama Kali)

1. **Klik Deploy**
   - Di pojok kanan atas, klik: **Deploy** > **New deployment**

2. **Konfigurasi Deployment**
   - Di "Select type", klik ⚙️ (gear icon)
   - Pilih: **Web app**
   - Isi form:
     - **Description**: `SIAP v1.0 - Initial Release`
     - **Execute as**: `Me (email@gmail.com)`
     - **Who has access**: `Anyone`
   
3. **Authorize**
   - Klik: **Deploy**
   - Akan muncul pop-up "Authorization required"
   - Klik: **Authorize access**
   - Pilih akun Google Anda
   - Klik: **Advanced**
   - Klik: **Go to SIAP - RPP Manager (unsafe)**
   - Klik: **Allow**

4. **Copy Web App URL**
   - Setelah deploy berhasil, akan muncul dialog
   - Copy **Web app URL**, contoh:
     ```
     https://script.google.com/macros/s/AKfycbwpg4JIf48swB6g1iqq37KebLti4w3jRlSPtz9Xcad_dzjo2P2vmLdmZ-B0x3JgOyLC/exec
     ```
   - **SIMPAN URL INI!** Ini adalah URL aplikasi Anda

### STEP 4: Update API URL di index.html

1. **Buka file index.html di Apps Script**
2. **Cari baris** (sekitar baris 500):
   ```javascript
   const API_URL = 'https://script.google.com/macros/s/...';
   ```
3. **Ganti** dengan Web App URL yang baru di-copy
4. **Save** (`Ctrl+S`)

### STEP 5: Deploy Ulang (Update)

1. **Klik Deploy** > **Manage deployments**
2. **Klik ✏️ (Edit)** pada deployment v1.0
3. **Ubah New Version** > pilih **New version**
4. **Description**: `SIAP v1.1 - Updated API URL`
5. **Klik Deploy**
6. **Copy Web App URL** (URL tetap sama, tapi version berubah)

### STEP 6: Testing

1. **Buka Web App URL** di browser
2. **Test Filter**: Seharusnya muncul "Tidak ada data RPP"
3. **Test Login**:
   - Klik: **Login Guru**
   - Password: `SMKBisaHebat`
   - Seharusnya berhasil login

### STEP 7: Input Data Manual (Opsional)

Untuk testing, input data manual di Google Sheets:

```
Baris 2:
A2: RPP Matematika Kelas X
B2: Matematika
C2: X
D2: Akuntansi dan Keuangan Lembaga
E2: A. Bahy, S.Pd.,M.Pd
F2: (kosongkan, akan otomatis)
G2: 0
H2: https://drive.google.com/file/d/EXAMPLE/view
```

Refresh web app, data seharusnya muncul.

## 🔐 Security Setup

### Ganti Password Default

Di file `Code.gs`, cari baris:
```javascript
const correctPassword = "SMKBisaHebat";
```

Ganti dengan password yang lebih aman:
```javascript
const correctPassword = "Password_Baru_Yang_Kuat_123!";
```

Save dan deploy ulang (ikuti STEP 5).

## 🎨 Kustomisasi (Opsional)

### Ubah Nama Sekolah

Di `index.html`, cari:
```html
<div class="logo">SMK NEGERI 1 MALUKU TENGAH</div>
```

Ganti dengan nama sekolah Anda.

### Ubah Warna Tema

Di `index.html`, section `<style>`, cari:
```css
background: linear-gradient(90deg, #3A7BD5, #00D2FF);
```

Ganti dengan warna pilihan Anda. Tools: https://cssgradient.io/

## 📤 Update Aplikasi (Setelah Deploy)

Jika ada perubahan kode:

1. Edit file di Apps Script
2. Save
3. Deploy > Manage deployments
4. Edit deployment terakhir
5. New version
6. Deploy

**URL tetap sama**, user tidak perlu update apapun.

## ✅ Verifikasi Deploy Sukses

- [ ] Web App URL bisa dibuka
- [ ] Tampilan responsive di mobile dan desktop
- [ ] Filter berfungsi (walaupun belum ada data)
- [ ] Login berfungsi dengan password
- [ ] Tab Upload muncul setelah login
- [ ] Form upload lengkap
- [ ] Tidak ada error di Console (F12)

## 🐛 Troubleshooting

### Error: "Authorization required"

**Solusi**: Ikuti ulang proses authorize di STEP 3.3

### Error: "Gagal memuat data"

**Penyebab**: Spreadsheet ID salah atau sheet name bukan "RPP"

**Solusi**:
1. Cek Spreadsheet ID di `Code.gs`
2. Pastikan sheet name adalah "RPP" (case sensitive)
3. Deploy ulang

### Error: "Respons kosong dari server"

**Penyebab**: API URL belum di-update atau deployment belum aktif

**Solusi**:
1. Cek API_URL di `index.html`
2. Pastikan sudah deploy ulang setelah update API URL
3. Clear browser cache

### Web App menampilkan versi lama

**Solusi**:
1. Hard refresh: `Ctrl+Shift+R` (Windows) atau `Cmd+Shift+R` (Mac)
2. Atau buka di Incognito/Private mode
3. Pastikan deploy menggunakan "New version" bukan "HEAD"

### Upload File Stuck

**Penyebab**: File terlalu besar atau timeout

**Solusi**:
1. Pastikan file < 10MB
2. Gunakan koneksi internet yang stabil
3. Jika masih gagal, coba file lebih kecil

## 📊 Monitoring

### Cek Logs

1. Buka Apps Script
2. Klik: **Executions** (di sidebar)
3. Lihat history eksekusi dan error

### Cek Quota

1. Buka: https://script.google.com/home
2. Klik project Anda
3. Project Settings
4. Lihat "Quotas"

## 🔄 Backup

### Backup Spreadsheet

1. File > Download > Microsoft Excel (.xlsx)
2. Simpan dengan nama: `SIAP_Backup_YYYY-MM-DD.xlsx`
3. Lakukan backup rutin (mingguan/bulanan)

### Backup Script

1. Di Apps Script: File > Make a copy
2. Rename: "SIAP - RPP Manager BACKUP"

## 🎓 Tips Deployment

1. **Test di Incognito** dulu sebelum share ke user
2. **Dokumentasikan password** di tempat aman
3. **Backup data** sebelum update major
4. **Test upload file** dengan berbagai format
5. **Monitor quota** Apps Script secara berkala

## 📞 Bantuan

Jika masih ada masalah:
1. Cek README.md untuk troubleshooting umum
2. Buka GitHub Issues
3. Kontak developer

---

✨ **Selamat! Aplikasi SIAP sudah online!**

Share URL ke guru-guru: [Web App URL Anda]