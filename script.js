// ---------- AUTH ----------
if (window.location.pathname.includes('dashboard.html')) {
    if (!localStorage.getItem('isLogin')) {
      window.location.href = 'index.html';
    }
  }
  
  // Initialize storage entries
  if (!localStorage.getItem('pembayaran')) localStorage.setItem('pembayaran', JSON.stringify([]));
  if (!localStorage.getItem('adminUser')) {
    localStorage.setItem('adminUser', 'admin');
    localStorage.setItem('adminPass', '1234');
  }
  
  // Elements
  const form = document.getElementById('formPembayaran');
  const tabelBody = document.getElementById('tabelBody');
  const totalPemasukanEl = document.getElementById('totalPemasukan');
  const bulanInput = document.getElementById('bulan');
  const jurusanFilterInput = document.getElementById('filterJurusan');
  
  const bgVideo = document.getElementById('bgVideo');
  const videoUpload = document.getElementById('videoUpload');
  const logoImg = document.getElementById('logoImg');
  const logoUpload = document.getElementById('logoUpload');
  
  // Load saved assets (video & logo)
  if (localStorage.getItem('bgVideo')) {
    bgVideo.src = localStorage.getItem('bgVideo');
  }
  if (localStorage.getItem('logoImg')) {
    logoImg.src = localStorage.getItem('logoImg');
  }
  
  // Payment data helper
  function getData(){
    return JSON.parse(localStorage.getItem('pembayaran') || '[]');
  }
  function setData(arr){
    localStorage.setItem('pembayaran', JSON.stringify(arr));
  }
  
  // Render table with filters
  function renderTabel(filterBln = '', filterJurusan = ''){
    const data = getData();
    tabelBody.innerHTML = '';
    let total = 0;
    const filtered = data.filter((d) => {
      if(filterBln){
        // filterBln format YYYY-MM
        if(!d.tanggal.startsWith(filterBln)) return false;
      }
      if(filterJurusan){
        if(d.jurusan.toLowerCase().trim() !== filterJurusan.toLowerCase().trim()) return false;
      }
      return true;
    });
  
    filtered.forEach((d, i) => {
      const no = i + 1;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${no}</td>
        <td>${escapeHtml(d.nama)}</td>
        <td>${escapeHtml(d.kelas)}</td>
        <td>${escapeHtml(d.jurusan)}</td>
        <td>${escapeHtml(d.jenis)}</td>
        <td>${numberWithCommas(d.jumlah)}</td>
        <td>${d.tanggal}</td>
        <td><button class="btn" onclick="hapusData(${getData().indexOf(d)})">Hapus</button></td>
      `;
      tabelBody.appendChild(row);
      total += Number(d.jumlah);
    });
  
    totalPemasukanEl.textContent = 'Rp ' + numberWithCommas(total);
  }
  
  // Utility: escape HTML
  function escapeHtml(str = ''){
    return String(str).replace(/[&<>"'`=\/]/g, function(s){ return ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#47;','`':'&#96;','=':'&#61;'
    })[s]; });
  }
  function numberWithCommas(x){
    return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  
  // Add data
  if (form) {
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const nama = document.getElementById('nama').value.trim();
      const kelas = document.getElementById('kelas').value.trim();
      const jurusan = document.getElementById('jurusan').value.trim();
      const jenis = document.getElementById('jenis').value.trim();
      const jumlah = parseInt(document.getElementById('jumlah').value) || 0;
      const tanggal = document.getElementById('tanggal').value;
  
      const arr = getData();
      arr.push({ nama, kelas, jurusan, jenis, jumlah, tanggal });
      setData(arr);
      renderTabel(bulanInput.value, jurusanFilterInput.value);
      form.reset();
    });
  }
  
  // Hapus satu data by real index
  function hapusData(index){
    const arr = getData();
    if (index < 0 || index >= arr.length) return;
    if (!confirm('Hapus data pembayaran ini?')) return;
    arr.splice(index, 1);
    setData(arr);
    renderTabel(bulanInput.value, jurusanFilterInput.value);
  }
  
  // Reset all data
  function resetAllData(){
    if (!confirm('Hapus semua data pembayaran? Tindakan ini tidak bisa dibatalkan.')) return;
    localStorage.setItem('pembayaran', JSON.stringify([]));
    renderTabel();
  }
  
  // Filter handler
  function filterData(){
    renderTabel(bulanInput.value, jurusanFilterInput.value);
  }
  
  // Cetak laporan (print)
  function cetakLaporan(){
    // Buka jendela print dengan tampilan saat ini
    window.print();
  }
  
  // Ekspor ke Excel (CSV -> Excel-compatible)
  function exportExcel(){
    const filterBln = bulanInput.value;
    const filterJur = jurusanFilterInput.value.trim();
  
    const data = getData().filter(d => {
      if(filterBln && !d.tanggal.startsWith(filterBln)) return false;
      if(filterJur && d.jurusan.toLowerCase() !== filterJur.toLowerCase()) return false;
      return true;
    });
  
    if(data.length === 0){
      alert('Tidak ada data untuk diekspor.');
      return;
    }
  
    // Buat CSV
    const headers = ['No','Nama','Kelas','Jurusan','Jenis Pembayaran','Jumlah','Tanggal'];
    const rows = data.map((d, i) => [
      i+1,
      d.nama,
      d.kelas,
      d.jurusan,
      d.jenis,
      d.jumlah,
      d.tanggal
    ]);
  
    let csvContent = '';
    csvContent += headers.join('\t') + '\n'; // pakai tab agar Excel membaca lebih rapi
    rows.forEach(r => {
      // wrap fields that may contain tab/newline
      csvContent += r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join('\t') + '\n';
    });
  
    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
  
    // nama file dengan filter info
    const filenameParts = ['laporan_keuangan'];
    if(filterBln) filenameParts.push(filterBln);
    if(filterJur) filenameParts.push(filterJur.replace(/\s+/g,'_'));
    const filename = filenameParts.join('_') + '.xls'; // .xls agar Excel membukanya
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  
  // Logout
  function logout(){
    localStorage.removeItem('isLogin');
    window.location.href = 'index.html';
  }
  
  // Modal Password
  function showGantiPassword(){
    document.getElementById('modalPassword').style.display = 'flex';
  }
  function closeModal(){
    document.getElementById('modalPassword').style.display = 'none';
  }
  function gantiPassword(){
    const oldP = document.getElementById('oldPass').value;
    const newP = document.getElementById('newPass').value;
    const msg = document.getElementById('msgPass');
  
    const saved = localStorage.getItem('adminPass') || '1234';
    if (oldP !== saved){
      msg.textContent = 'Password lama salah!';
      return;
    }
    if (!newP || newP.length < 3){
      msg.textContent = 'Password baru minimal 3 karakter';
      return;
    }
    localStorage.setItem('adminPass', newP);
    msg.style.color = 'green';
    msg.textContent = 'Password berhasil diganti';
    setTimeout(() => {
      msg.textContent = '';
      msg.style.color = '';
      closeModal();
    }, 1200);
  }
  
  // Video Upload
  if (videoUpload) {
    videoUpload.addEventListener('change', function(e){
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('video/')) { alert('Pilih file video'); return; }
      const reader = new FileReader();
      reader.onload = function(ev){
        const data = ev.target.result;
        localStorage.setItem('bgVideo', data);
        bgVideo.src = data;
        alert('Video background berhasil diganti');
      };
      reader.readAsDataURL(file);
    });
  }
  
  // Logo upload
  if (logoUpload) {
    logoUpload.addEventListener('change', function(e){
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) { alert('Pilih file gambar'); return; }
      const reader = new FileReader();
      reader.onload = function(ev){
        const data = ev.target.result;
        localStorage.setItem('logoImg', data);
        logoImg.src = data;
        alert('Logo berhasil diganti');
      };
      reader.readAsDataURL(file);
    });
  }
  
  // Escape & helper for safe initial rendering
  function init(){
    renderTabel();
    // set default date placeholder to today
    const d = new Date();
    const yyyy = d.getFullYear();
    let mm = (d.getMonth()+1).toString().padStart(2,'0');
    // attempt to keep UI consistent
  }
  init();
  