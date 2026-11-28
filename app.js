const KEY='libra_archive_data_v1';
const initial=[
{id:'1',no:'ARS-2026-001',title:'Surat Permohonan Pengadaan Buku',creator:'Bagian Perpustakaan',category:'Perpustakaan',type:'Surat Masuk',date:'2026-11-15',location:'Lemari A / Rak 01',description:'Permohonan pengadaan buku untuk koleksi perpustakaan semester berjalan.'},
{id:'2',no:'ARS-2026-002',title:'Laporan Inventaris Koleksi Buku',creator:'Petugas Inventaris',category:'Administrasi',type:'Dokumen Internal',date:'2026-11-12',location:'Lemari A / Rak 02',description:'Rekapitulasi inventaris koleksi buku dan bahan pustaka.'},
{id:'3',no:'ARS-2026-003',title:'Surat Undangan Rapat Koordinasi',creator:'Wakil Rektor Bidang Akademik',category:'Akademik',type:'Surat Masuk',date:'2026-11-10',location:'Lemari B / Rak 01',description:'Undangan rapat koordinasi pelayanan akademik.'},
{id:'4',no:'ARS-2026-004',title:'Rekap Anggaran Operasional Perpustakaan',creator:'Bagian Keuangan',category:'Keuangan',type:'Dokumen Internal',date:'2026-11-08',location:'Lemari C / Rak 03',description:'Dokumen rekap anggaran operasional tahun berjalan.'},
{id:'5',no:'ARS-2026-005',title:'Surat Balasan Kerja Sama Penerbit',creator:'Kepala Perpustakaan',category:'Umum',type:'Surat Keluar',date:'2026-11-05',location:'Lemari B / Rak 02',description:'Surat balasan terkait kerja sama penerbit dan perpustakaan.'},
{id:'6',no:'ARS-2026-006',title:'Data Tenaga Pustakawan',creator:'Bagian Kepegawaian',category:'Kepegawaian',type:'Dokumen Internal',date:'2026-10-29',location:'Lemari D / Rak 01',description:'Data petugas dan tenaga pustakawan.'}
];
let archives=loadData();let toastTimer;
function loadData(){try{const stored=localStorage.getItem(KEY);return stored?JSON.parse(stored):initial.slice()}catch{return initial.slice()}}
function save(){localStorage.setItem(KEY,JSON.stringify(archives))}
function fmtDate(s){if(!s)return '-';return new Date(s+'T00:00:00').toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function typeClass(t){return t==='Surat Masuk'?'incoming':t==='Surat Keluar'?'outgoing':'internal'}
function updateDashboard(){
 document.getElementById('statTotal').textContent=archives.length;
 document.getElementById('statIncoming').textContent=archives.filter(a=>a.type==='Surat Masuk').length;
 document.getElementById('statOutgoing').textContent=archives.filter(a=>a.type==='Surat Keluar').length;
 document.getElementById('statCategories').textContent=new Set(archives.map(a=>a.category)).size;
 document.getElementById('navCount').textContent=archives.length;
 const recent=[...archives].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
 document.getElementById('recentList').innerHTML=recent.length?recent.map(a=>`<div class="recent-row"><div class="doc-icon">▤</div><div><b>${esc(a.title)}</b><small>${esc(a.no)} · ${esc(a.category)}</small></div><span class="recent-date">${fmtDate(a.date)}</span></div>`).join(''):'<div class="empty-state">Belum ada arsip</div>';
 const cats=[...new Set(archives.map(a=>a.category))].map(c=>[c,archives.filter(a=>a.category===c).length]).sort((a,b)=>b[1]-a[1]);
 const colors=['#4380df','#26a876','#e89a43','#8d70d5','#45a9c7','#df7790'];
 document.getElementById('categorySummary').innerHTML=cats.length?cats.map((c,i)=>`<div class="category-item"><div class="category-label"><span>${esc(c[0])}</span><b>${c[1]} dokumen</b></div><div class="progress"><span style="width:${archives.length?Math.max(5,c[1]/archives.length*100):0}%;background:${colors[i%colors.length]}"></span></div></div>`).join(''):'<div class="empty-state">Kategori akan muncul setelah data ditambahkan.</div>';
 updateFilters();renderTable();
}
function updateFilters(){const sel=document.getElementById('categoryFilter');const current=sel.value;const cats=[...new Set(archives.map(a=>a.category))].sort();sel.innerHTML='<option value="">Semua kategori</option>'+cats.map(c=>`<option>${esc(c)}</option>`).join('');if(cats.includes(current))sel.value=current}
function renderTable(){
 const q=document.getElementById('searchInput').value.toLowerCase().trim(),cat=document.getElementById('categoryFilter').value,typ=document.getElementById('typeFilter').value;
 const filtered=archives.filter(a=>(!cat||a.category===cat)&&(!typ||a.type===typ)&&(!q||[a.no,a.title,a.creator,a.category,a.type,a.location,a.description].some(v=>(v||'').toLowerCase().includes(q))));
 document.getElementById('resultCount').textContent=`Menampilkan ${filtered.length} dari ${archives.length} data`;
 document.getElementById('archiveTable').innerHTML=filtered.length?filtered.map(a=>`<tr><td>${esc(a.no)}</td><td class="title-cell"><b>${esc(a.title)}</b><small>${esc(a.creator)}</small></td><td><span class="pill">${esc(a.category)}</span></td><td><span class="pill ${typeClass(a.type)}">${esc(a.type)}</span></td><td>${fmtDate(a.date)}</td><td>${esc(a.location)}</td><td><div class="actions"><button class="action-btn" title="Detail" onclick="detailArchive('${a.id}')">⌕</button><button class="action-btn" title="Edit" onclick="editArchive('${a.id}')">✎</button><button class="action-btn delete" title="Hapus" onclick="deleteArchive('${a.id}')">×</button></div></td></tr>`).join(''):`<tr><td colspan="7"><div class="empty-state"><b>Arsip tidak ditemukan</b>Coba ubah kata pencarian atau filter.</div></td></tr>`;
}
function switchView(view){document.getElementById('dashboardView').classList.toggle('hidden',view!=='dashboard');document.getElementById('archivesView').classList.toggle('hidden',view!=='archives');document.getElementById('crumbCurrent').textContent=view==='dashboard'?'Dashboard':'Data Arsip';document.querySelectorAll('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));document.getElementById('sidebar').classList.remove('open');if(view==='archives')renderTable()}
function openModal(item=null){document.getElementById('archiveForm').reset();document.getElementById('editId').value=item?.id||'';document.getElementById('modalTitle').textContent=item?'Edit Data Arsip':'Tambah Arsip Baru';if(item){for(const [id,key] of Object.entries({archiveNo:'no',archiveDate:'date',archiveTitle:'title',archiveCreator:'creator',archiveCategory:'category',archiveType:'type',archiveLocation:'location',archiveDescription:'description'}))document.getElementById(id).value=item[key]||''}else{document.getElementById('archiveDate').value=new Date().toISOString().slice(0,10);document.getElementById('archiveNo').value=`ARS-${new Date().getFullYear()}-${String(archives.length+1).padStart(3,'0')}`}document.getElementById('modalBackdrop').classList.remove('hidden')}
function closeModal(){document.getElementById('modalBackdrop').classList.add('hidden')}
function editArchive(id){const a=archives.find(x=>x.id===id);if(a)openModal(a)}
function detailArchive(id){const a=archives.find(x=>x.id===id);if(!a)return;alert(`DETAIL ARSIP\\n\\nNomor: ${a.no}\\nJudul: ${a.title}\\nPencipta: ${a.creator}\\nKategori: ${a.category}\\nJenis: ${a.type}\\nTanggal: ${fmtDate(a.date)}\\nLokasi: ${a.location}\\n\\nKeterangan: ${a.description||'-'}`)}
function deleteArchive(id){const a=archives.find(x=>x.id===id);if(!a)return;if(confirm(`Hapus arsip "${a.title}"? Data yang dihapus tidak dapat dipulihkan.`)){archives=archives.filter(x=>x.id!==id);save();updateDashboard();showToast('Arsip berhasil dihapus')}}
function showToast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2500)}
function exportCSV(){if(!archives.length){showToast('Tidak ada data untuk diekspor');return}const headers=['Nomor Arsip','Judul','Pencipta','Kategori','Jenis','Tanggal','Lokasi','Keterangan'];const rows=archives.map(a=>[a.no,a.title,a.creator,a.category,a.type,a.date,a.location,a.description||'']);const csv=[headers,...rows].map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='laporan-arsip-libra.csv';link.click();URL.revokeObjectURL(link.href);showToast('Laporan CSV berhasil diunduh')}
document.querySelectorAll('.nav-item[data-view]').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));
document.querySelectorAll('[data-view="archives"]').forEach(b=>b.addEventListener('click',()=>switchView('archives')));
document.querySelectorAll('[data-action="add"]').forEach(b=>b.addEventListener('click',()=>openModal()));
document.querySelectorAll('[data-action="export"]').forEach(b=>b.addEventListener('click',exportCSV));
document.getElementById('addFromDash').addEventListener('click',()=>openModal());
document.getElementById('addFromList').addEventListener('click',()=>openModal());
document.getElementById('exportBtn').addEventListener('click',exportCSV);
document.getElementById('searchInput').addEventListener('input',renderTable);
document.getElementById('categoryFilter').addEventListener('change',renderTable);
document.getElementById('typeFilter').addEventListener('change',renderTable);
document.getElementById('closeModal').addEventListener('click',closeModal);
document.getElementById('cancelModal').addEventListener('click',closeModal);
document.getElementById('modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});
document.getElementById('archiveForm').addEventListener('submit',e=>{e.preventDefault();const id=document.getElementById('editId').value;const item={id:id||Date.now().toString(),no:archiveNo.value.trim(),date:archiveDate.value,title:archiveTitle.value.trim(),creator:archiveCreator.value.trim(),category:archiveCategory.value,type:archiveType.value,location:archiveLocation.value.trim(),description:archiveDescription.value.trim()};if(id){archives=archives.map(a=>a.id===id?item:a);showToast('Data arsip berhasil diperbarui')}else{archives.unshift(item);showToast('Arsip baru berhasil ditambahkan')}save();updateDashboard();closeModal()});
document.getElementById('mobileMenu').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
updateDashboard();