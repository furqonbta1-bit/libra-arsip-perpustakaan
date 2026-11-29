
// ================================================
// LIBRA - SISTEM ARSIP PERPUSTAKAAN
// DATABASE ONLINE: SUPABASE
// ================================================

// 1. KONFIGURASI SUPABASE
const SUPABASE_URL = 'https://ufnvcvdeprjpmeso.supabase.co';
const SUPABASE_KEY = 'sb_publishable_M22g2X8aaHcPp5w482ZUaQ_SNxjGyJH';

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const TABLE = 'arsip_perpustakaan';

// 2. VARIABEL APLIKASI
let archives = [];
let toastTimer;


// 3. MENGUBAH DATA DATABASE KE FORMAT APLIKASI
function fromDatabase(row) {
  return {
    id: String(row.id),
    no: row.nomor_arsip || '',
    title: row.judul || '',
    creator: row.pencipta || '',
    category: row.kategori || '',
    type: row.jenis_dokumen || '',
    date: row.tanggal_arsip || '',
    location: row.lokasi_penyimpanan || '',
    description: row.deskripsi || ''
  };
}


// 4. MENGUBAH DATA APLIKASI KE FORMAT DATABASE
function toDatabase(item) {
  return {
    nomor_arsip: item.no,
    judul: item.title,
    pencipta: item.creator,
    kategori: item.category,
    jenis_dokumen: item.type,
    tanggal_arsip: item.date || null,
    lokasi_penyimpanan: item.location,
    deskripsi: item.description
  };
}


// 5. MENGAMBIL DATA DARI SUPABASE
async function loadData() {
  const { data, error } = await supabaseClient
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Gagal mengambil data:', error);
    showToast('Gagal terhubung ke database');
    return false;
  }

  archives = (data || []).map(fromDatabase);

  updateDashboard();

  return true;
}


// 6. FORMAT TANGGAL
function fmtDate(date) {
  if (!date) return '-';

  return new Date(date + 'T00:00:00').toLocaleDateString(
    'id-ID',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }
  );
}


// 7. MENGAMANKAN TEKS HTML
function esc(text = '') {
  return String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}


// 8. CLASS JENIS DOKUMEN
function typeClass(type) {
  if (type === 'Surat Masuk') return 'incoming';
  if (type === 'Surat Keluar') return 'outgoing';
  return 'internal';
}


// 9. DASHBOARD STATISTIK
function updateDashboard() {
  document.getElementById('statTotal').textContent =
    archives.length;

  document.getElementById('statIncoming').textContent =
    archives.filter(a => a.type === 'Surat Masuk').length;

  document.getElementById('statOutgoing').textContent =
    archives.filter(a => a.type === 'Surat Keluar').length;

  document.getElementById('statCategories').textContent =
    new Set(archives.map(a => a.category).filter(Boolean)).size;

  document.getElementById('navCount').textContent =
    archives.length;

  // Arsip terbaru
  const recent = [...archives]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 5);

  document.getElementById('recentList').innerHTML =
    recent.length
      ? recent.map(a => `
          <div class="recent-row">
            <div class="doc-icon">▤</div>
            <div>
              <b>${esc(a.title)}</b>
              <small>${esc(a.no)} · ${esc(a.category)}</small>
            </div>
            <span class="recent-date">${fmtDate(a.date)}</span>
          </div>
        `).join('')
      : '<div class="empty-state">Belum ada arsip</div>';

  // Ringkasan kategori
  const categories = [
    ...new Set(archives.map(a => a.category).filter(Boolean))
  ].map(category => [
    category,
    archives.filter(a => a.category === category).length
  ]).sort((a, b) => b[1] - a[1]);

  const colors = [
    '#4380df',
    '#26a876',
    '#e89a43',
    '#8d70d5',
    '#45a9c7',
    '#df7790'
  ];

  document.getElementById('categorySummary').innerHTML =
    categories.length
      ? categories.map((category, index) => `
          <div class="category-item">
            <div class="category-label">
              <span>${esc(category[0])}</span>
              <b>${category[1]} dokumen</b>
            </div>
            <div class="progress">
              <span style="
                width:${archives.length
                  ? Math.max(5, category[1] / archives.length * 100)
                  : 0}%;
                background:${colors[index % colors.length]}
              "></span>
            </div>
          </div>
        `).join('')
      : '<div class="empty-state">Kategori akan muncul setelah data ditambahkan.</div>';

  updateFilters();
  renderTable();
}


// 10. FILTER KATEGORI
function updateFilters() {
  const select = document.getElementById('categoryFilter');

  if (!select) return;

  const current = select.value;

  const categories = [
    ...new Set(archives.map(a => a.category).filter(Boolean))
  ].sort();

  select.innerHTML =
    '<option value="">Semua kategori</option>' +
    categories.map(category =>
      `<option value="${esc(category)}">${esc(category)}</option>`
    ).join('');

  if (categories.includes(current)) {
    select.value = current;
  }
}


// 11. MENAMPILKAN TABEL ARSIP (SUDAH DIPERBAIKI)
function renderTable() {
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const typeFilter = document.getElementById('typeFilter');

  const q = searchInput.value.toLowerCase().trim();
  const category = categoryFilter.value;
  const type = typeFilter.value;

  // PERBAIKAN: tanda kurung penutup filter sudah lengkap
  const filtered = archives.filter(a =>
    (!category || a.category === category) &&
    (!type || a.type === type) &&
    (!q || [
      a.no,
      a.title,
      a.creator,
      a.category,
      a.type,
      a.location,
      a.description
    ].some(value =>
      String(value || '').toLowerCase().includes(q)
    ))
  );

  document.getElementById('resultCount').textContent =
    `Menampilkan ${filtered.length} dari ${archives.length} data`;

  document.getElementById('archiveTable').innerHTML =
    filtered.length
      ? filtered.map(a => `
          <tr>
            <td>${esc(a.no)}</td>

            <td class="title-cell">
              <b>${esc(a.title)}</b>
              <small>${esc(a.creator)}</small>
            </td>

            <td>
              <span class="pill">${esc(a.category)}</span>
            </td>

            <td>
              <span class="pill ${typeClass(a.type)}">
                ${esc(a.type)}
              </span>
            </td>

            <td>${fmtDate(a.date)}</td>

            <td>${esc(a.location)}</td>

            <td>
              <div class="actions">
                <button class="action-btn"
                  title="Detail"
                  onclick="detailArchive('${a.id}')">
                  ⌕
                </button>

                <button class="action-btn"
                  title="Edit"
                  onclick="editArchive('${a.id}')">
                  ✎
                </button>

                <button class="action-btn delete"
                  title="Hapus"
                  onclick="deleteArchive('${a.id}')">
                  ×
                </button>
              </div>
            </td>
          </tr>
        `).join('')
      : `
        <tr>
          <td colspan="7">
            <div class="empty-state">
              <b>Arsip tidak ditemukan</b>
              Coba ubah kata pencarian atau filter.
            </div>
          </td>
        </tr>
      `;
}


// 12. PINDAH HALAMAN
function switchView(view) {
  document.getElementById('dashboardView')
    .classList.toggle('hidden', view !== 'dashboard');

  document.getElementById('archivesView')
    .classList.toggle('hidden', view !== 'archives');

  document.getElementById('crumbCurrent').textContent =
    view === 'dashboard' ? 'Dashboard' : 'Data Arsip';

  document.querySelectorAll('.nav-item[data-view]')
    .forEach(button => {
      button.classList.toggle(
        'active',
        button.dataset.view === view
      );
    });

  document.getElementById('sidebar')
    .classList.remove('open');

  if (view === 'archives') {
    renderTable();
  }
}


// 13. MEMBUKA FORM ARSIP
function openModal(item = null) {
  document.getElementById('archiveForm').reset();

  document.getElementById('editId').value =
    item ? item.id : '';

  document.getElementById('modalTitle').textContent =
    item ? 'Edit Data Arsip' : 'Tambah Arsip Baru';

  if (item) {
    const fields = {
      archiveNo: 'no',
      archiveDate: 'date',
      archiveTitle: 'title',
      archiveCreator: 'creator',
      archiveCategory: 'category',
      archiveType: 'type',
      archiveLocation: 'location',
      archiveDescription: 'description'
    };

    for (const [elementId, key] of Object.entries(fields)) {
      document.getElementById(elementId).value =
        item[key] || '';
    }
  } else {
    document.getElementById('archiveDate').value =
      new Date().toISOString().slice(0, 10);

    const nextNumber = archives.length + 1;

    document.getElementById('archiveNo').value =
      `ARS-${new Date().getFullYear()}-${String(nextNumber).padStart(3, '0')}`;
  }

  document.getElementById('modalBackdrop')
    .classList.remove('hidden');
}


// 14. MENUTUP FORM
function closeModal() {
  document.getElementById('modalBackdrop')
    .classList.add('hidden');
}


// 15. EDIT ARSIP
function editArchive(id) {
  const archive = archives.find(a => a.id === String(id));

  if (archive) {
    openModal(archive);
  }
}


// 16. DETAIL ARSIP
function detailArchive(id) {
  const archive = archives.find(a => a.id === String(id));

  if (!archive) return;

  alert(
    `DETAIL ARSIP\n\n` +
    `Nomor: ${archive.no}\n` +
    `Judul: ${archive.title}\n` +
    `Pencipta: ${archive.creator}\n` +
    `Kategori: ${archive.category}\n` +
    `Jenis: ${archive.type}\n` +
    `Tanggal: ${fmtDate(archive.date)}\n` +
    `Lokasi: ${archive.location}\n\n` +
    `Keterangan: ${archive.description || '-'}`
  );
}


// 17. HAPUS ARSIP DARI SUPABASE
async function deleteArchive(id) {
  const archive = archives.find(a => a.id === String(id));

  if (!archive) return;

  const confirmed = confirm(
    `Hapus arsip "${archive.title}"?\n\n` +
    'Data yang dihapus tidak dapat dipulihkan.'
  );

  if (!confirmed) return;

  const { error } = await supabaseClient
    .from(TABLE)
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Gagal menghapus:', error);
    showToast('Gagal menghapus data');
    return;
  }

  await loadData();

  showToast('Arsip berhasil dihapus');
}


// 18. NOTIFIKASI
function showToast(message) {
  const element = document.getElementById('toast');

  element.textContent = message;
  element.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    element.classList.remove('show');
  }, 2500);
}


// 19. EXPORT LAPORAN CSV
function exportCSV() {
  if (!archives.length) {
    showToast('Tidak ada data untuk diekspor');
    return;
  }

  const headers = [
    'Nomor Arsip',
    'Judul',
    'Pencipta',
    'Kategori',
    'Jenis',
    'Tanggal',
    'Lokasi',
    'Keterangan'
  ];

  const rows = archives.map(a => [
    a.no,
    a.title,
    a.creator,
    a.category,
    a.type,
    a.date,
    a.location,
    a.description || ''
  ]);

  const csv = [headers, ...rows]
    .map(row =>
      row.map(value =>
        `"${String(value ?? '').replaceAll('"', '""')}"`
      ).join(',')
    )
    .join('\r\n');

  const blob = new Blob(
    ['\ufeff' + csv],
    { type: 'text/csv;charset=utf-8;' }
  );

  const link = document.createElement('a');

  link.href = URL.createObjectURL(blob);
  link.download = 'laporan-arsip-libra.csv';

  link.click();

  URL.revokeObjectURL(link.href);

  showToast('Laporan CSV berhasil diunduh');
}


// 20. EVENT NAVIGASI
document.querySelectorAll('.nav-item[data-view]')
  .forEach(button => {
    button.addEventListener('click', () => {
      switchView(button.dataset.view);
    });
  });

document.querySelectorAll('[data-view="archives"]')
  .forEach(button => {
    button.addEventListener('click', () => {
      switchView('archives');
    });
  });


// 21. EVENT TAMBAH DATA
document.querySelectorAll('[data-action="add"]')
  .forEach(button => {
    button.addEventListener('click', () => openModal());
  });

document.getElementById('addFromDash')
  .addEventListener('click', () => openModal());

document.getElementById('addFromList')
  .addEventListener('click', () => openModal());


// 22. EVENT EXPORT
document.querySelectorAll('[data-action="export"]')
  .forEach(button => {
    button.addEventListener('click', exportCSV);
  });

document.getElementById('exportBtn')
  .addEventListener('click', exportCSV);


// 23. EVENT PENCARIAN DAN FILTER
document.getElementById('searchInput')
  .addEventListener('input', renderTable);

document.getElementById('categoryFilter')
  .addEventListener('change', renderTable);

document.getElementById('typeFilter')
  .addEventListener('change', renderTable);


// 24. EVENT MODAL
document.getElementById('closeModal')
  .addEventListener('click', closeModal);

document.getElementById('cancelModal')
  .addEventListener('click', closeModal);

document.getElementById('modalBackdrop')
  .addEventListener('click', event => {
    if (event.target.id === 'modalBackdrop') {
      closeModal();
    }
  });


// 25. TAMBAH DAN UPDATE DATA KE SUPABASE
document.getElementById('archiveForm')
  .addEventListener('submit', async event => {
    event.preventDefault();

    const id = document.getElementById('editId').value;

    const item = {
      no: document.getElementById('archiveNo').value.trim(),
      date: document.getElementById('archiveDate').value,
      title: document.getElementById('archiveTitle').value.trim(),
      creator: document.getElementById('archiveCreator').value.trim(),
      category: document.getElementById('archiveCategory').value,
      type: document.getElementById('archiveType').value,
      location: document.getElementById('archiveLocation').value.trim(),
      description: document.getElementById('archiveDescription').value.trim()
    };

    if (!item.no || !item.title || !item.category || !item.type) {
      showToast('Mohon lengkapi data wajib');
      return;
    }

    // UPDATE DATA
    if (id) {
      const { error } = await supabaseClient
        .from(TABLE)
        .update(toDatabase(item))
        .eq('id', id);

      if (error) {
        console.error('Gagal memperbarui:', error);
        showToast('Gagal memperbarui data');
        return;
      }

      showToast('Data arsip berhasil diperbarui');
    }

    // TAMBAH DATA BARU
    else {
      const { error } = await supabaseClient
        .from(TABLE)
        .insert([toDatabase(item)]);

      if (error) {
        console.error('Gagal menambahkan:', error);
        showToast('Gagal menambahkan data');
        return;
      }

      showToast('Arsip baru berhasil ditambahkan');
    }

    await loadData();

    closeModal();
  });


// 26. MENU MOBILE
document.getElementById('mobileMenu')
  .addEventListener('click', () => {
    document.getElementById('sidebar')
      .classList.toggle('open');
  });


// 27. MULAI APLIKASI
async function startApp() {
  showToast('Menghubungkan ke database...');

  const success = await loadData();

  if (success) {
    showToast('LIBRA berhasil terhubung ke database online');
  }
}

startApp();
