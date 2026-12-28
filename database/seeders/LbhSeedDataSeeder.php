<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\ContactInfo;
use App\Models\LegalService;
use App\Models\OrganizationProfile;
use App\Models\TeamMember;
use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class LbhSeedDataSeeder extends Seeder
{
    public function run(): void
    {
        // Admin awal hanya dibuat jika ADMIN_INITIAL_EMAIL & ADMIN_INITIAL_PASSWORD diisi di .env
        $adminEmail = config('lbh.admin.initial_email');
        $adminPassword = config('lbh.admin.initial_password');
        if (! empty($adminEmail) && ! empty($adminPassword)) {
            User::firstOrCreate(
                ['email' => strtolower(trim((string) $adminEmail))],
                [
                    'name' => (string) config('lbh.admin.initial_name', 'Administrator Utama'),
                    'password' => Hash::make((string) $adminPassword),
                    'role' => 'Super Admin',
                    'status' => 'Aktif',
                ]
            );
        }

        OrganizationProfile::firstOrCreate(['id' => 1], [
            'name' => 'LBH Ansor Tangerang Selatan',
            'tagline' => 'Lembaga Bantuan Hukum & Pengabdian Masyarakat Tangerang Selatan',
            'short_description' => 'Lembaga bantuan hukum yang berkomitmen memperluas akses terhadap keadilan, edukasi hukum, dan pendampingan masyarakat di wilayah Tangerang Selatan secara humanis dan berintegritas.',
            'history_title' => 'Sejarah Singkat & Latar Belakang (Draf Placeholder)',
            'history_content' => '[Konten Placeholder — Dapat diedit melalui Admin CMS] LBH Ansor Tangerang Selatan dibentuk sebagai wadah pengabdian sosial di bidang hukum bagi warga Kota Tangerang Selatan dan sekitarnya.',
            'profile_content' => '[Konten Placeholder — Dapat diedit melalui Admin CMS] Menjembatani kebutuhan masyarakat terhadap informasi hukum yang jernih, konsultasi awal yang mudah diakses, serta pendampingan penyelesaian perkara.',
            'vision' => '[Draf Visi — Edit di Admin] Mewujudkan masyarakat Tangerang Selatan yang sadar hukum, terlindungi hak-hak konstitusionalnya, serta memperoleh akses keadilan yang setara dan bermartabat.',
            'missions' => [
                '[Draf Misi 1 — Edit di Admin] Memberikan layanan konsultasi dan informasi hukum yang mudah diakses oleh masyarakat luas.',
                '[Draf Misi 2 — Edit di Admin] Menyelenggarakan penyuluhan, edukasi, dan literasi hukum bagi komunitas, warga, dan kelompok rentan.',
                '[Draf Misi 3 — Edit di Admin] Mendorong penyelesaian sengketa secara berkeadilan melalui musyawarah/mediasi maupun pendampingan hukum.',
                '[Draf Misi 4 — Edit di Admin] Membangun tata kelola lembaga bantuan hukum yang transparan, akuntabel, dan berintegritas.',
            ],
            'values' => [
                ['id' => 'val-1', 'title' => 'Integritas', 'description' => 'Menjunjung tinggi kejujuran, etika profesi, dan keteguhan moral.'],
                ['id' => 'val-2', 'title' => 'Profesionalisme', 'description' => 'Bekerja secara cermat, terstruktur, dan berlandaskan peraturan perundang-undangan.'],
                ['id' => 'val-3', 'title' => 'Kepedulian terhadap Masyarakat', 'description' => 'Pendekatan humanis, mendengarkan persoalan warga tanpa diskriminasi.'],
                ['id' => 'val-4', 'title' => 'Komitmen terhadap Keadilan', 'description' => 'Memperjuangkan akses terhadap keadilan serta perlindungan hak hukum masyarakat.'],
            ],
            'community_commitment' => '[Konten Placeholder — Edit di Admin] Kami menjaga kerahasiaan informasi pemohon dan menyampaikan analisis hukum secara objektif.',
            'legal_note' => 'Catatan: Informasi pada halaman profil ini merupakan kerangka konten awal (DEMO/Placeholder) yang dapat diperbarui administrator sesuai dokumen legalitas resmi organisasi.',
        ]);

        $services = [
            ['slug' => 'konsultasi-hukum', 'name' => 'Konsultasi Hukum', 'category' => 'Non-Litigasi', 'icon_name' => 'MessageSquare', 'short_description' => 'Layanan tanya jawab dan pemetaan awal permasalahan hukum masyarakat.', 'sort_order' => 1],
            ['slug' => 'hukum-pidana', 'name' => 'Hukum Pidana', 'category' => 'Litigasi & Pendampingan', 'icon_name' => 'Gavel', 'short_description' => 'Informasi hak tersangka, korban, maupun saksi dalam proses peradilan pidana.', 'sort_order' => 2],
            ['slug' => 'hukum-perdata', 'name' => 'Hukum Perdata', 'category' => 'Non-Litigasi & Litigasi', 'icon_name' => 'Scale', 'short_description' => 'Konsultasi sengketa perjanjian, jual beli, sewa-menyewa, dan hak keperdataan.', 'sort_order' => 3],
            ['slug' => 'hukum-keluarga', 'name' => 'Hukum Keluarga', 'category' => 'Non-Litigasi & Peradilan Agama/Umum', 'icon_name' => 'Users', 'short_description' => 'Penjelasan hukum perkawinan, hak asuh anak, nafkah, perwalian, dan waris.', 'sort_order' => 4],
            ['slug' => 'hukum-pertanahan', 'name' => 'Hukum Pertanahan', 'category' => 'Agraria & Properti', 'icon_name' => 'Home', 'short_description' => 'Konsultasi awal status kepemilikan lahan, batas bidang tanah, dan sertipikat.', 'sort_order' => 5],
            ['slug' => 'hukum-ketenagakerjaan', 'name' => 'Hukum Ketenagakerjaan', 'category' => 'Hubungan Industrial', 'icon_name' => 'Briefcase', 'short_description' => 'Konsultasi hak pekerja, kontrak kerja PKWT/PKWTT, upah, dan perselisihan PHK.', 'sort_order' => 6],
            ['slug' => 'pendampingan-penyelesaian-sengketa', 'name' => 'Pendampingan & Penyelesaian Sengketa', 'category' => 'Mediasi & Advokasi', 'icon_name' => 'Handshake', 'short_description' => 'Fasilitasi komunikasi hukum, mediasi non-litigasi, dan kesepakatan damai.', 'sort_order' => 7],
            ['slug' => 'edukasi-penyuluhan-hukum', 'name' => 'Edukasi dan Penyuluhan Hukum', 'category' => 'Pengabdian Masyarakat', 'icon_name' => 'BookOpen', 'short_description' => 'Program literasi hukum bagi warga, organisasi kepemudaan, dan sekolah.', 'sort_order' => 8],
        ];

        foreach ($services as $srv) {
            LegalService::firstOrCreate(['slug' => $srv['slug']], array_merge($srv, [
                'full_description' => '[Kandidat Konten Layanan — Dapat diaktifkan/diedit di Admin] ' . $srv['short_description'],
                'scope' => ['Pemetaan posisi hukum awal', 'Penjelasan hak dan kewajiban sesuai peraturan'],
                'consultable_issues' => ['Permohonan informasi hukum terkait ' . $srv['name']],
                'procedures' => ['Ajukan formulir konsultasi', 'Verifikasi awal oleh sekretariat', 'Penjadwalan sesi konsultasi'],
                'required_documents' => ['Identitas diri pemohon saat sesi tatap muka'],
                'faqs' => [],
                'is_active' => true,
                'status' => 'published',
            ]));
        }

        TeamMember::firstOrCreate(['slug' => 'pimpinan-lembaga-placeholder'], [
            'name' => 'Ketua / Direktur Lembaga (Placeholder)',
            'role' => 'Pimpinan LBH Ansor Tangerang Selatan',
            'specialization' => 'Koordinasi Kebijakan Bantuan Hukum & Advokasi Publik',
            'education' => '[Data Pendidikan — Lengkapi melalui Admin CMS]',
            'experience' => '[Placeholder] Pengalaman profesional dan riwayat advokasi akan diisi setelah data resmi pengurus ditetapkan.',
            'short_bio' => 'Profil placeholder untuk pimpinan lembaga.',
            'photo_url' => '',
            'is_placeholder' => true,
            'status' => 'published',
            'sort_order' => 1,
        ]);

        Activity::firstOrCreate(['slug' => 'penyuluhan-kesadaran-hukum-warga-ciputat'], [
            'title' => 'Penyuluhan Kesadaran Hukum & Perlindungan Hak Warga (Contoh DEMO)',
            'category' => 'Penyuluhan Hukum',
            'activity_date' => '2026-10-18',
            'location' => 'Kecamatan Ciputat, Tangerang Selatan (Contoh Lokasi)',
            'short_description' => 'Sesi edukasi terbuka mengenai pengenalan hak hukum dasar dan mekanisme konsultasi.',
            'full_description' => '[Dokumentasi DEMO — Dapat diedit melalui Admin CMS] Kegiatan penyuluhan hukum tatap muka bagi masyarakat Tangerang Selatan.',
            'image_url' => '/src/assets/images/kegiatan_penyuluhan_warga_1796486828466.jpg',
            'status' => 'published',
        ]);

        $cat = ArticleCategory::firstOrCreate(['slug' => 'edukasi-hukum'], [
            'name' => 'Edukasi Hukum',
            'description' => 'Artikel pengantar hukum praktis yang mudah dipahami masyarakat umum.',
        ]);

        Article::firstOrCreate(['slug' => 'memahami-hak-warga-saat-menghadapi-perjanjian-kerja-dan-phk'], [
            'article_category_id' => $cat->id,
            'title' => 'Memahami Hak Pekerja dalam Perjanjian Kerja dan Prosedur Penyelesaian Perselisihan PHK',
            'category' => $cat->name,
            'author' => 'Tim Redaksi LBH Ansor Tangsel (DEMO)',
            'published_at' => '2026-11-20',
            'read_time_minutes' => 5,
            'summary' => 'Panduan ringkas mengenai perbedaan PKWT dan PKWTT serta tahapan musyawarah bipartit.',
            'image_url' => '/src/assets/images/artikel_edukasi_hukum_1796486827504.jpg',
            'sections' => [[
                'id' => 'sec-1',
                'heading' => 'Mengapa Perjanjian Kerja Tertulis Penting bagi Pekerja?',
                'paragraphs' => ['Perjanjian kerja memuat hak dan kewajiban pokok pekerja maupun pengusaha.'],
            ]],
            'views' => 0,
            'status' => 'published',
        ]);

        ContactInfo::firstOrCreate(['id' => 1], [
            'address' => '[Alamat Kantor Resmi — Lengkapi di Admin CMS], Kota Tangerang Selatan, Banten',
            'city_region' => 'Tangerang Selatan, Banten, Indonesia',
            'whatsapp_number' => '6281200000000',
            'whatsapp_display' => '0812-0000-0000 (Placeholder)',
            'email' => 'sekretariat@lbhansortangsel.example',
            'operational_hours' => [
                'Senin – Jumat: 09.00 – 16.30 WIB',
                'Sabtu: 09.00 – 13.00 WIB (Dengan Perjanjian)',
                'Minggu & Hari Libur Nasional: Tutup',
            ],
            'latitude' => -6.2886,
            'longitude' => 106.7179,
            'instagram_url' => 'https://instagram.com',
            'facebook_url' => 'https://facebook.com',
            'youtube_url' => 'https://youtube.com',
        ]);

        WebsiteSetting::firstOrCreate(['id' => 1], [
            'site_title' => 'LBH Ansor Tangerang Selatan',
            'meta_description' => 'Website resmi profil lembaga, layanan bantuan hukum, edukasi masyarakat, dan pengajuan konsultasi LBH Ansor Tangerang Selatan.',
            'hero_headline' => 'Memberikan Akses Keadilan dan Perlindungan Hukum untuk Semua.',
            'hero_subheadline' => 'LBH Ansor Tangerang Selatan hadir sebagai lembaga yang berkomitmen memberikan edukasi, konsultasi, dan pendampingan hukum bagi masyarakat.',
            'cta_headline' => 'Jangan Ragu untuk Memahami dan Memperjuangkan Hak Hukum Anda.',
            'cta_description' => 'Hubungi LBH Ansor Tangerang Selatan untuk memperoleh informasi mengenai layanan konsultasi dan bantuan hukum.',
            'demo_notice_visible' => true,
            'laravel_api_base_url' => (string) config('lbh.api_base_url'),
        ]);
    }
}
