# DailyFlow — Make Every Day Count.
PWA produktivitas pribadi: HTML + CSS + JavaScript murni, data di IndexedDB, tanpa backend/login.

## Jalankan lokal
`python3 -m http.server 8080` di folder ini, lalu buka http://localhost:8080 (service worker butuh http://localhost atau https).

## Deploy ke GitHub Pages
1. Buat repository, upload semua isi folder ini ke root (`index.html` harus di root).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)` → Save.
3. Buka `https://<username>.github.io/<repo>/`. Semua path relatif, jadi aman di subpath.

## Pasang di Android
Buka URL di Chrome → menu ⋮ → *Install app* / *Add to Home screen*.

## Penyimpanan
IndexedDB `dailyflow` (v1) dengan store: tasks, routineTemplates, routineInstances, habits, habitLogs, categories, reflections, focusSessions, settings. Data tetap ada setelah browser ditutup, tetapi hilang bila data situs dihapus. Tanggal memakai zona Asia/Jakarta. Instance routine memakai ID `templateId_tanggal` sehingga tidak bisa terduplikasi.

## Update
Ubah `V` di `sw.js` (mis. `dailyflow-v2`) setiap kali ada perubahan file agar cache lama diganti.

## Status
Selesai: Home, Tasks (CRUD, filter, cari), Routines (hybrid checklist), PWA offline.
Berikutnya: Habits, Calendar, Statistics, Focus, Reflection, Notifications, Settings, Backup/Restore.
