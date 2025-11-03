function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'api') {
    return handleAPI(e);
  }
  
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('SIAP - SMK Negeri 1 Maluku Tengah')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  return handleAPI(e);
}

function handleAPI(e) {
  const params = e.parameter;
  let postData = null;
  
  try {
    if (e.postData && e.postData.contents) {
      postData = JSON.parse(e.postData.contents);
    }
  } catch (error) {
    Logger.log('Error parsing POST data: ' + error.toString());
  }
  
  const method = params.method || (postData ? postData.method : null);
  
  let result = {};
  
  try {
    switch(method) {
      case 'validatePassword':
        const pwd = params.password || (postData ? postData.password : null);
        result = { success: validatePassword(pwd) };
        break;
      case 'getAllData':
        result = { success: true, data: getSheetData() };
        break;
      case 'getMataPelajaran':
        result = { success: true, data: getMataPelajaran() };
        break;
      case 'getKelas':
        result = { success: true, data: getKelas() };
        break;
      case 'getProgramKeahlian':
        result = { success: true, data: getProgramKeahlian() };
        break;
      case 'getDataGuru':
        result = { success: true, data: getDataGuru() };
        break;
      case 'getMataPelajaranList':
        result = { success: true, data: getMataPelajaranList() };
        break;
      case 'getProgramKeahlianList':
        result = { success: true, data: getProgramKeahlianList() };
        break;
      case 'uploadRPP':
        result = uploadRPP(postData.rppData, postData.fileData);
        break;
      case 'incrementDownload':
        const judul = params.judul || (postData ? postData.judul : null);
        incrementDownload(judul);
        result = { success: true };
        break;
      default:
        result = { success: false, message: 'Method not found: ' + method };
    }
  } catch(error) {
    Logger.log('Error in handleAPI: ' + error.toString());
    result = { success: false, message: error.toString() };
  }
  
  // PENTING: Set header CORS untuk mengizinkan akses dari browser
  const output = ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
  
  return output;
}

function validatePassword(password) {
  const correctPassword = "SMKBisaHebat";
  if (!password) return false;
  const trimmedPassword = password.trim();
  
  Logger.log('Password validation: ' + (trimmedPassword === correctPassword));
  return trimmedPassword === correctPassword;
}

function getSheetData() {
  try {
    const ss = SpreadsheetApp.openById('1mPi12rwMGr2b2khtRAncbsc99ddlMGm3nSu8bmGSXiQ');
    const sheet = ss.getSheetByName('RPP');
    
    if (!sheet) {
      Logger.log('Sheet RPP tidak ditemukan!');
      return [];
    }
    
    const lastRow = sheet.getLastRow();
    Logger.log('Total rows in sheet: ' + lastRow);
    
    if (lastRow < 2) {
      Logger.log('No data found (only header or empty)');
      return [];
    }
    
    const data = sheet.getRange(1, 1, lastRow, 8).getValues();
    const headers = data[0].map(h => String(h).trim());
    
    Logger.log('Headers: ' + JSON.stringify(headers));
    
    const rows = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = {};
      let hasData = false;
      
      for (let j = 0; j < headers.length; j++) {
        const cellValue = data[i][j];
        const headerName = headers[j];
        
        if (headerName === 'Jumlah Download') {
          row[headerName] = typeof cellValue === 'number' ? cellValue : 0;
        } else if (headerName === 'Tanggal Upload') {
          if (cellValue instanceof Date) {
            row[headerName] = cellValue.toISOString();
          } else if (cellValue) {
            row[headerName] = new Date(cellValue).toISOString();
          } else {
            row[headerName] = new Date().toISOString();
          }
        } else {
          row[headerName] = cellValue ? String(cellValue).trim() : '';
        }
        
        if (cellValue && cellValue !== '') {
          hasData = true;
        }
      }
      
      if (hasData && row['Judul RPP'] && row['Judul RPP'] !== '') {
        rows.push(row);
      }
    }
    
    Logger.log('Total data rows returned: ' + rows.length);
    return rows;
    
  } catch (error) {
    Logger.log('Error in getSheetData: ' + error.toString());
    throw new Error('Gagal mengambil data: ' + error.message);
  }
}

function getMataPelajaran() {
  try {
    const data = getSheetData();
    const mapel = [...new Set(data.map(row => row['Mata Pelajaran']).filter(val => val && val !== ''))];
    return mapel.sort();
  } catch (error) {
    Logger.log('Error in getMataPelajaran: ' + error.toString());
    return [];
  }
}

function getKelas() {
  try {
    const data = getSheetData();
    const kelas = [...new Set(data.map(row => row['Kelas']).filter(val => val && val !== ''))];
    return kelas.sort();
  } catch (error) {
    Logger.log('Error in getKelas: ' + error.toString());
    return [];
  }
}

function getProgramKeahlian() {
  try {
    const data = getSheetData();
    const program = [...new Set(data.map(row => row['Program Keahlian']).filter(val => val && val !== ''))];
    return program.sort();
  } catch (error) {
    Logger.log('Error in getProgramKeahlian: ' + error.toString());
    return [];
  }
}

function getDataGuru() {
  const guruData = {
    "A. Bahy, S.Pd.,M.Pd": "https://drive.google.com/drive/folders/1Zo-fCX31Ttjp-GpRYP6x84nhPh3MPIlk?usp=sharing",
    "E.A. Wacanno, S.Pd": "https://drive.google.com/drive/folders/1I77qpDRbD3m_LpVTs0daMlycfW9IFTpG?usp=drive_link",
    "O.A. Lawalata, S.Pd": "https://drive.google.com/drive/folders/16AiQqzHoTpp58TNpbKHxNiuuwyNFwiUk?usp=drive_link",
    "A. Leuwol, S.Pd": "https://drive.google.com/drive/folders/16an_w-gcrdTWZXqrwx2C4EJN_jk6b_j5?usp=drive_link",
    "B.W. Tanamal, S.Pd": "https://drive.google.com/drive/folders/1EOFKDb_lmNGKEhdt9KWJHgDDRfnCckGm?usp=drive_link",
    "T.M.A. Kappuw, S.Pd": "https://drive.google.com/drive/folders/12qcdiJfKf8R36EPNdnbCX_MPqBCz_Vtk?usp=drive_link",
    "R. Lewenussa, S.Pd": "https://drive.google.com/drive/folders/1BfxCH2OaputNYDV-SbfGEZ_lFt2U-J5l?usp=drive_link",
    "Yulan Talarima, S.Pd.,Gr": "https://drive.google.com/drive/folders/1LMS4egjyW5XQpipSIP79XtOISPoQqs7u?usp=drive_link",
    "S. Singadji , S.Kom": "https://drive.google.com/drive/folders/1pmG9aG4o7vdsfiLAHuET1iVJX7Ep1cHi?usp=drive_link",
    "N. Ch. Elias, S.Pd.,M.Pd": "https://drive.google.com/drive/folders/1_SBxq9_j3rUlIOCYnw1IFFeLmXTVeCeQ?usp=drive_link",
    "A. Dj. Tuasikal, S.Pd.,M.Si": "https://drive.google.com/drive/folders/1lrdh0Fm6p4WRxn4eficION9MBcqYnohU?usp=drive_link",
    "D. Simaela, S.Pd": "https://drive.google.com/drive/folders/179UyjKhayGC4yRyxpA1xtHUtQfWZLjXn?usp=drive_link",
    "R. Nilapantjuran, S.Pd": "https://drive.google.com/drive/folders/12FcuvjlziwC1Ov0BYrV0MQha9BStzgTj?usp=drive_link",
    "R. E. Ruhukail, S.Pd.,M.Pd": "https://drive.google.com/drive/folders/1_4QCQEXZmInknq9OwK9pLwqb5KBO2BcE?usp=drive_link",
    "T.S. Polnaya, S.Th": "https://drive.google.com/drive/folders/1phrcpYjrFHxn3Fv8jCHzRQJC9zimFX_9?usp=drive_link",
    "Djumiaty, S.PdI": "https://drive.google.com/drive/folders/1QHF6NMXojche192GwCZGPHiX3GQEh0NJ?usp=drive_link",
    "F.L. Pelletimu, S.Th": "https://drive.google.com/drive/folders/1MKlAhP946o8u4qSFV9Okfnpc4EYiwZ9P?usp=drive_link",
    "V. Ruhukail, S.Pd": "https://drive.google.com/drive/folders/1Exkz9YWRlxcFH-Y_9cif0MCWYiY0KWbh?usp=drive_link",
    "Dahasian, S.Pd.,Gr": "https://drive.google.com/drive/folders/1vqRms11cu9C6FCRl-2wmwQH80dBwk0Hy?usp=drive_link",
    "H. Salampessy, SE": "https://drive.google.com/drive/folders/1FdqPOvMJejw6-DwqTwhsgLuV8dI3rILK?usp=drive_link",
    "H.S. Kapressy, S.Pd.,M.Pd": "https://drive.google.com/drive/folders/1gu8J1cGMJEYKS4iRGnzfBdcRi-EgNZE1?usp=drive_link",
    "M. Kunu, S.Pd": "https://drive.google.com/drive/folders/1Q_VaOgh5od3TKS_c1FvepnpiduWhUpsX?usp=drive_link",
    "Dani Iswanti, S.Sos": "https://drive.google.com/drive/folders/1hmgD8aDVd1U6dwHy9qIJcNuj8J0uiQYV?usp=drive_link",
    "A. A.W.J. Soplantila, S.Tr.Par": "https://drive.google.com/drive/folders/1eIsGo6yDvucsu40ARPLe8zis-N19_-HV?usp=drive_link",
    "Daud Ali Pakan, S.Pd": "https://drive.google.com/drive/folders/1nFonhHfq7TzMS1XZzp2girO2_ybHAJo6?usp=drive_link",
    "Marwana Nurdin, SST": "https://drive.google.com/drive/folders/1NqvCugdqCNna5QKuN462g4zAkhY_njS3?usp=drive_link",
    "Kalsum Mony, S.Pd": "https://drive.google.com/drive/folders/1lCYsew2gF28cfQNAmERWxhu0lyj0O5tr?usp=drive_link",
    "Abdul Manan Payapo, S.T": "https://drive.google.com/drive/folders/16gMJ6t4PYFuFvLZ9uoOrpcRndDRnnsVf?usp=drive_link",
    "R. A. Ririhena, SM.Gr": "https://drive.google.com/drive/folders/1ScW6M9oJ9yGGLD1wmqJ73tJVNw5Bfli4?usp=drive_link",
    "Allcresdo Latumeirissa, S.Pd": "https://drive.google.com/drive/folders/1VBCFCUU7E4tVzhCRifJxEV4LnVjvfIcX?usp=drive_link",
    "M. Siwabessy, S.Tr.Par": "https://drive.google.com/drive/folders/1PqG-TLTbm0IFD_VH6ziWikrmRtHdxgmj?usp=drive_link",
    "E. Tamaela, A.Md": "https://drive.google.com/drive/folders/1v9KW5s9r9K-UrEvDnQL6OhXw9ybOwuOl?usp=drive_link",
    "Wa Mulina, S.Pd": "https://drive.google.com/drive/folders/1vOESML7E8r8xOzQa_Eh2X_XHOcKeLrQs?usp=drive_link",
    "Papuangan Syamsudin, A.Md": "https://drive.google.com/drive/folders/1R3gXcqnZtKqdUNAfxXx0TGTy9ff8uv-Q?usp=drive_link",
    "Diwanti Wally, A.Md": "https://drive.google.com/drive/folders/1VXcxiKx1LXoQjWt5EcvWoSjdbygZOtxT?usp=drive_link",
    "J. Resiloy": "https://drive.google.com/drive/folders/1X9kBvsVZH_qSth7E08J6mseNgEWQnhk0?usp=drive_link",
    "Lukas M. Wacanno, S.Pd": "https://drive.google.com/drive/folders/1EYW3p6g0X15F43A3tX68eJ2tx5nYBK4m?usp=drive_link",
    "Mani Jamaludin, S.Kom": "https://drive.google.com/drive/folders/1vg4gej5RN4f_MxWM3idzwfo-KUqSLHbL?usp=drive_link",
    "Gloria Stevana Pattiradjawane, S.Tr.TI": "https://drive.google.com/drive/folders/1WZDT7eopxkb-GhOc95df7o9UaRK8biHt?usp=drive_link",
    "Netri Wailaruno, S.Pd": "https://drive.google.com/drive/folders/1n-KoDvL5aHQOHQ7nyS800LLCTTLcuC8y?usp=drive_link",
    "Axl Denis Hallatu, S.Kom": "https://drive.google.com/drive/folders/1MsMrStOSljZHti0ySxfCSXfED0jnLgzp?usp=drive_link",
    "R.Y. Ririhena, S.PdKom": "https://drive.google.com/drive/folders/1xzz3r_JcujMs1WtcsR1Rqb7iO6YPVl2q?usp=drive_link",
    "Suharja Duhalim, S.Pd": "https://drive.google.com/drive/folders/1HXmp3HBFZCtI7dw4NAqFPCJNa6hM6o_k?usp=drive_link",
    "Efrem More Meto, S.Fil": "https://drive.google.com/drive/folders/1FKIPs0DYk9HZI55OxPX0I8vtsyWhmwT_?usp=drive_link",
    "Budiarto Tahidi, S.Pd": "https://drive.google.com/drive/folders/1WemyASLDrUFWrpRBp96mqWGq4lLB_HmK?usp=drive_link"
  };
  
  return Object.keys(guruData).sort().reduce((sorted, key) => {
    sorted[key] = guruData[key];
    return sorted;
  }, {});
}

function getMataPelajaranList() {
  return [
    "Pendidikan Agama Islam", "Pendidikan Agama Kristen", "Pendidikan Agama Katolik",
    "Pendidikan Pancasila", "Bahasa Indonesia", "Pendidikan Jasmani, Olah Raga dan Kesehatan",
    "Sejarah", "Seni Budaya (Seni Musik)", "Muatan Lokal (Membatik)", "Matematika",
    "Bahasa Inggris", "Informatika", "Projek IPAS", "Dasar Program Keahlian MPLB",
    "Dasar Program Keahlian AKL", "Dasar Program Keahlian AKL2", 
    "DPK PMS (Wawasan dunia kerja bidang pemasaran di berbagai industri )",
    "DPK PMS (Kecakapan kerja dasar (basic job skills), K3 dan budayakerja)",
    "DPK TJKT1 (Media dan jaringan telekomunikasi)",
    "DPK TJKT2 (Perkembangan teknologi di bidang teknik jaringan komputer dan telekomunikasi)",
    "DPK TJKT3 (Proses bisnis di bidang teknik jaringan komputer dan telekomunikasi)",
    "Dasar Program Keahlian PMS2", "Dasar Program Keahlian ULP", "Dasar Program Keahlian TJKT 2",
    "Dasar Program Keahlian PMS3", "Dasar Program Keahlian TK", "Projek Kreatif dan Kewirausahaan",
    "Mata Pelajaran Pilihan", "KK MPLB Peng. Adm. Umum", "KK MPLB (Peng. SDM)",
    "KK MPLB (Peng. Rapat/Pertemuan)", "KK MPLB (Teknologi Perkantoran)",
    "KK MPLB (Humas dan Keprotokolan)", "KK MPLB (Pengelolaan Keuangan)",
    "KK MPLB (Pegelolaan Kearsipan)", "KK MPLB (Komunikasi di tempat kerja)",
    "KK MPLB (Pengelolaan Sarpras)", "KK MPLB (Pelayanan pelanggan/kolega)",
    "Produk Kreatif dan Kewirausahaan", "KK AKL (Prk Akun Perusahaan Jasa, Dagang dan Manufaktur)",
    "KK AKL (Prk Akun Lembaga/IP)", "KK AKL (MYOB)", "KK AKL (Akuntansi Keuangan)",
    "KK AKL (Administrasi Pajak)", "Digital Branding",
    "KK PMS (komunikasi bisnis ,  pengemasan dan pendistribusian, dan VM )",
    "KK ULP (Pengelolaan Perjalanan Wisata)", "KK ULP (Pmsn dan Perh.  Trf Tr. Laut Darat & Udara",
    "KK ULP (Pemanduan Perjalanan Wisata)", "KK AKL (Ekonomi Bisnis & Adm. Umum)",
    "KK PMS (Komunikasi Bisnis)", "KK PMS (Marketing)", "KK PMS (Pengelolaan Bisnis Ritel)",
    "Mata Pelajaran Pilihan MPLB", "Mata Pelajaran Pilihan AKL", "Mata Pelajaran Pilihan PMS",
    "Mata Pelajaran Pilihan ULP", "Mata Pelajaran Pilihan TJKT", "Mata Pelajaran Pilihan TK",
    "Kreativitas, Inovasi dan Kewirausahaan", "Perencanaan dan Pengelolaan Perjalanan Wisata",
    "KK ULP (MICE)", "Produk Wisata Berbasis Digital", "KK TJKT (Adm. Sistem Jaringan)",
    "KK TJKT (Teknologi Jaringan Kabel dan Nirkabel)", "KK TJKT (Perencanaan dan Pengalamatan Jaringan)",
    "KK TJKT (Pem. & Konfig Perangkat Jaringan)", "KK TJKT (Keamanan Jaringan)",
    "KK TJKT (FFTx)", "KK TJKT (Koneksi Jaringan Telekomunikasi)",
    "Mapel Pilihan TJKT (Pemograman & IoT)", "KK TJKT (FFTh)", "Instalasi Motor Listrik",
    "KK TK (Instalasi Penerangan Listrik)", "KK TK (Instalasi Tenaga Listrik)",
    "Mulok (Bahasa Jerman)", "KK TK (Instalasi Motor Listrik)", "Konsentrasi Keahlian TJKT",
    "Muatan Lokal", "KK MPLB (Sarpras)", "KK MPLB (Kearsipan)", "Komunikasi",
    "Mapel Pilihan (Koding)", "Kokurikuler PJBL",
    "KK PMS (Marketing, perencanaan bisnis dan customers service)",
    "KK PMS (Administrasi transaksi, pengelolaan bisnis ritel)"
  ].sort();
}

function getProgramKeahlianList() {
  return [
    "Manajemen Perkantoran dan Layanan Bisnis",
    "Akuntansi dan Keuangan Lembaga",
    "Pemasaran",
    "Usaha Layanan Pariwisata",
    "Teknik Jaringan Komputer dan Telekomunikasi",
    "Teknik Ketenagalistrikan"
  ].sort();
}

function uploadRPP(rppData, fileData) {
  try {
    Logger.log('Starting upload...');
    
    const folderName = 'RPP_Uploads';
    let folder;
    
    const folders = DriveApp.getFoldersByName(folderName);
    if (folders.hasNext()) {
      folder = folders.next();
    } else {
      folder = DriveApp.createFolder(folderName);
    }
    
    const blob = Utilities.newBlob(
      Utilities.base64Decode(fileData.data),
      fileData.mimeType,
      fileData.fileName
    );
    
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    const fileUrl = file.getUrl();
    
    const ss = SpreadsheetApp.openById('1mPi12rwMGr2b2khtRAncbsc99ddlMGm3nSu8bmGSXiQ');
    let sheet = ss.getSheetByName('RPP');
    
    if (!sheet) {
      sheet = ss.insertSheet('RPP');
      sheet.appendRow(['Judul RPP', 'Mata Pelajaran', 'Kelas', 'Program Keahlian', 'Nama Guru', 'Tanggal Upload', 'Jumlah Download', 'Link RPP']);
    }
    
    sheet.appendRow([
      rppData.judulRPP,
      rppData.mataPelajaran,
      rppData.kelas,
      rppData.programKeahlian,
      rppData.namaGuru,
      new Date(),
      0,
      fileUrl
    ]);
    
    Logger.log('Upload successful!');
    return { 
      success: true, 
      message: 'RPP berhasil diupload!',
      fileUrl: fileUrl
    };
  } catch (error) {
    Logger.log('Upload error: ' + error.toString());
    return { 
      success: false, 
      message: 'Gagal upload: ' + error.message
    };
  }
}

function incrementDownload(judulRPP) {
  try {
    const ss = SpreadsheetApp.openById('1mPi12rwMGr2b2khtRAncbsc99ddlMGm3nSu8bmGSXiQ');
    const sheet = ss.getSheetByName('RPP');
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === judulRPP) {
        const currentDownloads = data[i][6] || 0;
        sheet.getRange(i + 1, 7).setValue(currentDownloads + 1);
        Logger.log('Download incremented for: ' + judulRPP);
        break;
      }
    }
  } catch (error) {
    Logger.log('Error incrementing download: ' + error.toString());
  }
}