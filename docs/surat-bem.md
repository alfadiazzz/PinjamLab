# Surat BEM

- **Wajib** untuk setiap pengajuan dan harus mencakup semua anggota.
- Format PDF, JPG, atau PNG. Ukuran maksimal diatur di Pengaturan (default 5 MB).
- Disimpan di disk privat `local` (bukan `public`); jalurnya ada di `peminjaman.surat_path`.
- Diunduh lewat `GET /pengajuan/{id}/surat`. Hanya **admin** dan **pengaju** pengajuan itu yang boleh; anggota lain dan mahasiswa lain mendapat 403.
- Tidak ada tautan langsung ke file, jadi URL file tidak bisa ditebak atau dibagikan.
