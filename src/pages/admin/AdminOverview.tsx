import {
  Activity,
  ArrowUpRight,
  Briefcase,
  Calendar,
  Clock,
  FileText,
  Inbox,
  Users,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { CONSULTATION_STATUS_LIST } from '../../utils/validation';
import { Card, PageHeader, cx } from '../../components/ui';
import type { AdminTab } from './AdminDashboard';

interface AdminOverviewProps {
  onOpenTab?: (tab: AdminTab) => void;
}

export function AdminOverview({ onOpenTab }: AdminOverviewProps) {
  const { articles, services, team, activities, consultations, logs } = useCms();

  const pendingConsultations = consultations.filter(
    (c) => c.status === 'Baru Masuk' || c.status === 'Dalam Peninjauan'
  ).length;

  const stats: {
    label: string;
    value: number;
    icon: typeof FileText;
    tab: AdminTab;
    highlight?: boolean;
  }[] = [
    { label: 'Total Artikel', value: articles.length, icon: FileText, tab: 'artikel' },
    { label: 'Total Layanan', value: services.length, icon: Briefcase, tab: 'layanan' },
    { label: 'Anggota Tim', value: team.length, icon: Users, tab: 'tim' },
    { label: 'Total Kegiatan', value: activities.length, icon: Calendar, tab: 'kegiatan' },
    { label: 'Konsultasi', value: consultations.length, icon: Inbox, tab: 'konsultasi' },
    {
      label: 'Belum Diproses',
      value: pendingConsultations,
      icon: Clock,
      tab: 'konsultasi',
      highlight: pendingConsultations > 0,
    },
  ];

  const statusCounts = CONSULTATION_STATUS_LIST.map((status) => ({
    status,
    count: consultations.filter((c) => c.status === status).length,
  }));
  const maxCount = Math.max(1, ...statusCounts.map((s) => s.count));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ringkasan Dashboard CMS"
        description="Statistik konten publik dan antrean permohonan konsultasi terhubung langsung ke API backend."
      />

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onOpenTab?.(stat.tab)}
              className={cx(
                'surface-card-interactive p-4 text-left flex flex-col justify-between gap-4 min-h-[104px] cursor-pointer',
                stat.highlight && 'border-[#F5D99D] bg-[#FEF6E6]/45'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[12.5px] font-medium text-[#525B56] leading-snug">
                  {stat.label}
                </span>
                <Icon
                  className={cx(
                    'w-4 h-4 shrink-0 mt-0.5',
                    stat.highlight ? 'text-[#8A4F08]' : 'text-[#154A14]'
                  )}
                  aria-hidden="true"
                />
              </div>
              <div className="flex items-end justify-between gap-2">
                <span className="font-mono-tabular text-[26px] leading-none font-semibold text-[#1F2421]">
                  {stat.value}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#66706A]" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Grafik Konsultasi */}
        <Card className="lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
            <div>
              <h2 className="type-card text-[#1F2421]">
                Distribusi Status Permohonan Konsultasi
              </h2>
              <p className="text-[13px] text-[#525B56] mt-0.5">
                Rekapitulasi berdasarkan tahapan penanganan saat ini
              </p>
            </div>
            <span className="font-mono-tabular text-[13px] font-semibold text-[#154A14] bg-[#EAF1E8] px-2.5 py-1 rounded-md">
              Total: {consultations.length}
            </span>
          </div>

          <div className="space-y-4" aria-label="Grafik status konsultasi">
            {statusCounts.map((item) => {
              const pct = Math.round((item.count / maxCount) * 100);
              return (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-[#1F2421]">{item.status}</span>
                    <span className="font-mono-tabular font-semibold text-[#154A14]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-[#F2F5F1] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#154A14] rounded-full transition-[width] duration-300"
                      style={{ width: `${item.count === 0 ? 0 : Math.max(6, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Aktivitas Admin Terbaru */}
        <Card className="lg:col-span-5">
          <div className="flex items-center gap-2 mb-5">
            <Activity className="w-4 h-4 text-[#154A14]" aria-hidden="true" />
            <h2 className="type-card text-[#1F2421]">Aktivitas Admin Terbaru</h2>
          </div>

          {logs.length === 0 ? (
            <p className="text-[14px] text-[#525B56]">Belum ada catatan aktivitas.</p>
          ) : (
            <div className="divide-y divide-[#E3E8E3]">
              {logs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-3.5 first:pt-0 last:pb-0">
                  <p className="text-[13.5px] font-medium text-[#1F2421]">{log.action}</p>
                  <p className="text-[13px] text-[#154A14] mt-0.5 truncate">{log.target}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#66706A]">
                    <span>{log.actor}</span>
                    <span className="font-mono-tabular">{log.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
