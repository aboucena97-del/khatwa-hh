import { useState, useMemo } from 'react';
import { Search, Building2, Home } from 'lucide-react';
import { WILAYAS, type Wilaya } from '../data/wilayas';
import { filterWilayas, formatDZD } from '../utils/store';

interface WilayasSectionProps {
  onSelectWilayaForOrder: (wilayaCode: string) => void;
}

const ZONE_TABS: { id: 'all' | 'new' | Wilaya['zone']; label: string }[] = [
  { id: 'all', label: 'كل الولايات (69)' },
  { id: 'new', label: 'الجديدة (59–69)' },
  { id: 'north', label: 'الشمال' },
  { id: 'east', label: 'الشرق' },
  { id: 'west', label: 'الغرب' },
  { id: 'highlands', label: 'الهضاب' },
  { id: 'south', label: 'الجنوب' },
];

export function WilayasSection({ onSelectWilayaForOrder }: WilayasSectionProps) {
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState<'all' | 'new' | Wilaya['zone']>('all');
  const [showAllRows, setShowAllRows] = useState(false);

  const filtered = useMemo(() => filterWilayas(query, zone), [query, zone]);
  const visibleRows = showAllRows || query.trim().length > 0 || zone !== 'all' ? filtered : filtered.slice(0, 12);

  return (
    <section id="delivery" className="scroll-mt-28 py-16 md:py-24 border-t border-[#E4E4E7] bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1D4ED8] mb-2">تغطية شاملة لكامل التراب الوطني</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#18181B] [text-wrap:balance]">
              أسعار التوصيل لجميع ولايات الجزائر الـ 69
            </h2>
            <p className="text-sm sm:text-base text-[#52525B] mt-3 leading-relaxed">
              نصل إلى جميع الولايات بما فيها الولايات الـ 11 الجديدة (59 إلى 69)، مع خياري الاستلام من المكتب (Stop-Desk) أو التوصيل إلى باب المنزل والدفع عند الاستلام.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-[#52525B] shrink-0">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#18181B]" />
              <span>للمكتب من <strong className="text-[#18181B] tabular-nums">300 د.ج</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4 text-[#18181B]" />
              <span>للمنزل من <strong className="text-[#18181B] tabular-nums">450 د.ج</strong></span>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-1 p-1 bg-[#F4F4F5] rounded-lg overflow-x-auto">
            {ZONE_TABS.map((tab) => {
              const active = zone === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setZone(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#71717A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="wilaya-search" className="sr-only">ابحث باسم الولاية أو الرقم</label>
            <input
              id="wilaya-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالاسم أو الرقم (مثال: 60 أو بريكة)..."
              className="w-full pr-9 pl-3 py-2 text-sm border border-[#E4E4E7] rounded-lg bg-[#FAFAF9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-[#E4E4E7] rounded-xl">
          <table className="w-full text-right text-sm border-collapse">
            <thead className="bg-[#FAFAF9] border-b border-[#E4E4E7] text-xs font-semibold text-[#52525B]">
              <tr>
                <th className="py-3.5 px-4 whitespace-nowrap">الرقم</th>
                <th className="py-3.5 px-4 whitespace-nowrap">الولاية</th>
                <th className="py-3.5 px-4 whitespace-nowrap">التوصيل للمكتب</th>
                <th className="py-3.5 px-4 whitespace-nowrap">التوصيل للمنزل</th>
                <th className="py-3.5 px-4 whitespace-nowrap">المدة المتوقعة</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-left">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] bg-white">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#52525B]">
                    لا توجد ولاية مطابقة لبحثك «{query}». جرّب البحث برقم بين 01 و 69.
                  </td>
                </tr>
              ) : (
                visibleRows.map((w) => (
                  <tr key={w.code} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-semibold text-[#18181B] tabular-nums">{w.code}</td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-[#18181B]">{w.nameAr}</span>
                      {w.isNew && (
                        <span className="text-xs text-[#1D4ED8] font-medium mr-2">· ولاية جديدة</span>
                      )}
                    </td>
                    <td className="py-3 px-4 tabular-nums text-[#18181B]">{formatDZD(w.officePrice)}</td>
                    <td className="py-3 px-4 tabular-nums text-[#18181B] font-medium">{formatDZD(w.homePrice)}</td>
                    <td className="py-3 px-4 text-[#52525B] whitespace-nowrap">{w.deliveryDays}</td>
                    <td className="py-3 px-4 text-left whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectWilayaForOrder(w.code)}
                        className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-4 cursor-pointer"
                      >
                        اختيار للطلب
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {zone === 'all' && query.trim().length === 0 && (
          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-xs text-[#52525B] tabular-nums">
              عرض {visibleRows.length} من أصل {WILAYAS.length} ولاية
            </p>
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className="px-4 py-2 text-sm font-medium text-[#18181B] border border-[#D4D4D8] hover:border-[#18181B] rounded-lg transition-colors cursor-pointer"
            >
              {showAllRows ? 'إظهار أول 12 ولاية فقط' : 'عرض جميع الولايات الـ 69'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
