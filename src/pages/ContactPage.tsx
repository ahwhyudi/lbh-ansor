import { useEffect, useState, type FormEvent } from 'react';
import {
  Clock,
  Code2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { OfficeMap } from '../components/common/OfficeMap';
import { PageHero } from '../components/common/PageHero';
import {
  Alert,
  Button,
  Card,
  Field,
  Input,
  Select,
  Textarea,
} from '../components/ui';
import { useCms, type ConsultationSubmissionResult } from '../context/CmsContext';
import { useInteraction } from '../context/InteractionContext';
import {
  formatWhatsAppLink,
  getPublicServices,
  validateConsultationForm,
  type ValidationErrors,
} from '../utils/validation';

interface ContactPageProps {
  onNavigate: (path: string) => void;
  quotaExceeded: boolean;
  preselectedCategory?: string;
}

export function ContactPage({
  onNavigate,
  quotaExceeded,
  preselectedCategory,
}: ContactPageProps) {
  const { contact, services, settings, submitConsultation } = useCms();
  const { withLoading, toast } = useInteraction();
  const activeServices = getPublicServices(services);
  const categoryOptions = Array.from(
    new Set([
      ...activeServices.map((s) => s.name),
      'Konsultasi Hukum Umum',
      'Lainnya',
    ])
  );

  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(
    preselectedCategory || categoryOptions[0] || 'Konsultasi Hukum'
  );
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<ConsultationSubmissionResult | null>(null);
  const [showIntegrationNote, setShowIntegrationNote] = useState(false);

  useEffect(() => {
    if (preselectedCategory) {
      setCategory(preselectedCategory);
    }
  }, [preselectedCategory]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateConsultationForm({
      fullName,
      whatsapp,
      email,
      category,
      subject,
      description,
      privacyAccepted,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      toast.error('Mohon periksa kembali kolom yang masih perlu diperbaiki.');
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const created = await withLoading('Mengirim permohonan konsultasi...', () =>
        submitConsultation({
          fullName,
          whatsapp,
          email,
          category,
          subject,
          description,
          privacyAccepted,
        })
      );

      setSubmittedRecord(created);
      setFullName('');
      setWhatsapp('');
      setEmail('');
      setSubject('');
      setDescription('');
      setPrivacyAccepted(false);
      toast.success(
        `Permohonan diterima dengan nomor ${created.registrationNumber}.`,
        'Berhasil Dikirim'
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Terjadi kendala saat mengirim permohonan. Silakan coba lagi.';
      setSubmitError(msg);
      toast.error(msg, 'Gagal Mengirim');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Hubungi Kami"
        title="Kontak & Pengajuan Konsultasi Hukum"
        description="Sampaikan kebutuhan informasi atau permohonan konsultasi hukum Anda melalui kanal resmi LBH Ansor Tangerang Selatan."
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Kontak Kami' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Informasi Kontak & Peta */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 bg-[#F7F9F6] border border-[#E3E8E3] rounded-xl space-y-5">
                <h2 className="type-card text-[18px] text-[#1F2421]">
                  Sekretariat Layanan
                </h2>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#66706A]">
                      Alamat Kantor
                    </p>
                    <p className="mt-1 text-[14.5px] text-[#1F2421] leading-relaxed">
                      {contact.address}
                    </p>
                    <p className="text-[12.5px] text-[#66706A] mt-0.5">{contact.cityRegion}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E3E8E3] flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#66706A]">
                      Nomor WhatsApp
                    </p>
                    <a
                      href={formatWhatsAppLink(contact.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-[14.5px] font-semibold text-[#154A14] hover:underline"
                    >
                      {contact.whatsappDisplay}
                    </a>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E3E8E3] flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-[#66706A]">
                      Email Resmi
                    </p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="mt-1 inline-block text-[14.5px] font-medium text-[#1F2421] hover:text-[#154A14] break-all"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E3E8E3] flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#66706A]">
                      Jam Operasional
                    </p>
                    <ul className="mt-1 space-y-1 text-[14.5px] text-[#1F2421]">
                      {contact.operationalHours.map((hour, i) => (
                        <li key={i}>{hour}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E3E8E3]">
                  <p className="text-[12.5px] font-semibold text-[#66706A] mb-2">
                    Media Sosial
                  </p>
                  <div className="flex flex-wrap gap-3 text-[13px] font-semibold text-[#154A14]">
                    <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Instagram
                    </a>
                    <span className="text-[#CBD3CB]">·</span>
                    <a href={contact.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Facebook
                    </a>
                    <span className="text-[#CBD3CB]">·</span>
                    <a href={contact.youtubeUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      YouTube
                    </a>
                  </div>
                </div>
              </div>

              <OfficeMap
                latitude={contact.latitude}
                longitude={contact.longitude}
                address={contact.address}
                cityRegion={contact.cityRegion}
                quotaExceeded={quotaExceeded}
              />
            </div>

            {/* Formulir Konsultasi Hukum */}
            <div className="lg:col-span-7">
              <Card padding="lg" className="space-y-6">
                <div>
                  <h2 className="type-section text-[#1F2421]">
                    Formulir Pengajuan Konsultasi
                  </h2>
                  <p className="mt-2 text-[14.5px] text-[#525B56] leading-relaxed">
                    Lengkapi formulir berikut untuk menjadwalkan konsultasi awal bersama tim penerima
                    layanan kami.
                  </p>
                </div>

                <Alert tone="warning" title="Peringatan Keamanan Informasi">
                  Mohon tidak mengirimkan dokumen rahasia, nomor rekening, kata sandi, atau rincian
                  perkara sensitif melalui formulir publik ini. Cukup tuliskan pokok persoalan secara
                  ringkas.
                </Alert>

                {submitError && <Alert tone="error">{submitError}</Alert>}

                {submittedRecord && (
                  <Alert
                    tone="success"
                    title="Permohonan Konsultasi Berhasil Dikirim & Tersimpan"
                  >
                    Nomor registrasi Anda:{' '}
                    <span className="font-mono-tabular font-semibold text-[#154A14]">
                      {submittedRecord.registrationNumber}
                    </span>
                    . Permohonan telah tersimpan aman ke backend API dengan status awal{' '}
                    <strong>{submittedRecord.status}</strong> dan dapat ditinjau oleh petugas
                    berwenang melalui{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('/admin')}
                      className="underline font-semibold text-[#154A14] cursor-pointer"
                    >
                      Dashboard Admin &gt; Permohonan Konsultasi
                    </button>
                    .
                  </Alert>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <Field
                    id="fullName"
                    label="Nama Lengkap"
                    required
                    error={errors.fullName}
                  >
                    <Input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Masukkan nama lengkap Anda"
                      aria-invalid={Boolean(errors.fullName)}
                    />
                  </Field>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Field
                      id="whatsapp"
                      label="Nomor WhatsApp"
                      required
                      error={errors.whatsapp}
                    >
                      <Input
                        id="whatsapp"
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        aria-invalid={Boolean(errors.whatsapp)}
                      />
                    </Field>

                    <Field
                      id="email"
                      label="Alamat Email"
                      required
                      error={errors.email}
                    >
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com"
                        aria-invalid={Boolean(errors.email)}
                      />
                    </Field>
                  </div>

                  <Field
                    id="category"
                    label="Kategori Permasalahan Hukum"
                    required
                    error={errors.category}
                  >
                    <Select
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      aria-invalid={Boolean(errors.category)}
                    >
                      {categoryOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <Field
                    id="subject"
                    label="Subjek Konsultasi"
                    required
                    error={errors.subject}
                  >
                    <Input
                      id="subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Contoh: Konsultasi perjanjian kerja atau batas tanah"
                      aria-invalid={Boolean(errors.subject)}
                    />
                  </Field>

                  <Field
                    id="description"
                    label="Deskripsi Singkat Permasalahan"
                    required
                    error={errors.description}
                  >
                    <Textarea
                      id="description"
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Tuliskan ringkasan persoalan secara singkat dan jelas (hindari pencantuman dokumen rahasia)."
                      aria-invalid={Boolean(errors.description)}
                    />
                  </Field>

                  <div>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        id="privacyAccepted"
                        type="checkbox"
                        checked={privacyAccepted}
                        onChange={(e) => setPrivacyAccepted(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-[#154A14] rounded border-[#CBD3CB]"
                      />
                      <span className="text-[13.5px] text-[#525B56] leading-relaxed">
                        Saya menyetujui kebijakan privasi dan memahami bahwa pengiriman formulir ini
                        bersifat permohonan konsultasi awal, bukan perikatan kuasa hukum langsung.
                      </span>
                    </label>
                    {errors.privacyAccepted && (
                      <p className="mt-1 text-[12.5px] text-[#991B1B]" role="alert">
                        {errors.privacyAccepted}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <Button type="submit" size="lg" disabled={isSubmitting}>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isSubmitting ? 'Mengirim Permohonan...' : 'Kirim Permohonan Konsultasi'}
                      </span>
                    </Button>

                    {/* <button
                      type="button"
                      onClick={() => setShowIntegrationNote((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#525B56] hover:text-[#154A14] cursor-pointer"
                    >
                      <Code2 className="w-4 h-4" aria-hidden="true" />
                      <span>Spesifikasi Endpoint Laravel</span>
                    </button> */}
                  </div>
                </form>

                {showIntegrationNote && (
                  <div className="p-4 bg-[#F7F9F6] border border-[#E3E8E3] rounded-lg text-[13px] text-[#1F2421] space-y-2">
                    <p className="font-semibold">
                      Arsitektur Endpoint Backend (/api/v1 &amp; Laravel 12+)
                    </p>
                    <p className="text-[#525B56] leading-relaxed">
                      Formulir mengirim data ke{' '}
                      <code className="font-mono-tabular">POST /api/v1/consultations</code> dengan
                      validasi ketat, rate limiting, serta sanitasi server-side. Kode backend
                      Laravel 12+ &amp; MySQL menyatu langsung di folder proyek ini (
                      <code className="font-mono-tabular">app/</code>,{' '}
                      <code className="font-mono-tabular">routes/api.php</code>,{' '}
                      <code className="font-mono-tabular">database/</code>) untuk target API{' '}
                      <code className="font-mono-tabular">
                        {settings.laravelApiBaseUrl}/consultations
                      </code>
                      .
                    </p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
