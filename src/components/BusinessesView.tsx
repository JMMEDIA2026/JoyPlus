import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Settings,
  Star,
  Store,
  X,
} from 'lucide-react';
import { BusinessCategory, BusinessPlace, LanguageCode } from '../types/currency';

interface BusinessesViewProps {
  language: LanguageCode;
  onOpenAdmin: () => void;
}

type CategoryFilter = 'all' | 'saved' | BusinessCategory;

const SAVED_BUSINESSES_KEY = 'joy_plus_saved_businesses_v1';

const COPY: Record<
  LanguageCode,
  {
    searchPlaceholder: string;
    adminBtn: string;
    refreshLabel: string;
    retry: string;
    loading: string;
    loadError: string;
    emptyTitle: string;
    emptyDesc: string;
    emptySavedTitle: string;
    emptySavedDesc: string;
    noResults: string;
    call: string;
    map: string;
    copyPhone: string;
    savePlace: string;
    savedPlace: string;
    categories: Record<CategoryFilter, string>;
  }
> = {
  ko: {
    searchPlaceholder: '업체명, 지역, 메모 검색',
    adminBtn: '관리자',
    refreshLabel: '목록 새로고침',
    retry: '다시 시도',
    loading: '업체 목록을 불러오는 중...',
    loadError: '업체 목록을 불러오지 못했습니다.',
    emptyTitle: '등록된 업체가 없습니다',
    emptyDesc: '별도 관리자 페이지에서 업체를 등록하면 이곳에 자동으로 표시됩니다.',
    emptySavedTitle: '즐겨찾기한 업체가 없습니다',
    emptySavedDesc: '자주 찾는 업체 카드의 북마크 버튼을 눌러 저장해 보세요.',
    noResults: '검색 조건에 맞는 업체가 없습니다.',
    call: '전화',
    map: '지도',
    copyPhone: '복사',
    savePlace: '즐겨찾기 추가',
    savedPlace: '즐겨찾기 해제',
    categories: {
      all: '전체',
      saved: '즐겨찾기',
      exchange: '환전',
      food: '맛집',
      cafe: '카페',
      medical: '병원',
      hotel: '숙소',
      etc: '기타',
    },
  },
  en: {
    searchPlaceholder: 'Search name, area, note',
    adminBtn: 'Admin',
    refreshLabel: 'Refresh places',
    retry: 'Retry',
    loading: 'Loading places...',
    loadError: 'Could not load places.',
    emptyTitle: 'No places listed yet',
    emptyDesc: 'Places added from the separate admin page will appear here automatically.',
    emptySavedTitle: 'No saved places yet',
    emptySavedDesc: 'Tap the bookmark icon on any place to save it here.',
    noResults: 'No matching places found.',
    call: 'Call',
    map: 'Map',
    copyPhone: 'Copy',
    savePlace: 'Save place',
    savedPlace: 'Remove bookmark',
    categories: {
      all: 'All',
      saved: 'Saved',
      exchange: 'Exchange',
      food: 'Food',
      cafe: 'Cafe',
      medical: 'Medical',
      hotel: 'Stay',
      etc: 'Other',
    },
  },
  lo: {
    searchPlaceholder: 'ຄົ້ນຫາຊື່ຮ້ານ, ສະຖານທີ່',
    adminBtn: 'ຜູ້ດູແລ',
    refreshLabel: 'ໂຫຼດໃໝ່',
    retry: 'ລອງໃໝ່',
    loading: 'ກຳລັງໂຫຼດລາຍຊື່ຮ້ານ...',
    loadError: 'ບໍ່ສາມາດໂຫຼດລາຍຊື່ຮ້ານໄດ້.',
    emptyTitle: 'ຍັງບໍ່ມີຮ້ານຄ້າ',
    emptyDesc: 'ຮ້ານຄ້າທີ່ລົງທະບຽນໃນໜ້າຜູ້ດູແລຈະສະແດງຢູ່ບ່ອນນີ້ໂດຍອັດຕະໂນມັດ.',
    emptySavedTitle: 'ຍັງບໍ່ມີຮ້ານທີ່ບັນທຶກ',
    emptySavedDesc: 'ກົດປຸ່ມບຸກມາກໃນຮ້ານທີ່ມັກເພື່ອບັນທຶກໄວ້.',
    noResults: 'ບໍ່ພົບຮ້ານຄ້າ.',
    call: 'ໂທ',
    map: 'ແຜນທີ່',
    copyPhone: 'ສຳເນົາ',
    savePlace: 'ບັນທຶກຮ້ານ',
    savedPlace: 'ຍົກເລີກບັນທຶກ',
    categories: {
      all: 'ທັງໝົດ',
      saved: 'ທີ່ບັນທຶກ',
      exchange: 'ແລກເງິນ',
      food: 'ອາຫານ',
      cafe: 'ຄາເຟ່',
      medical: 'ໂຮງໝໍ',
      hotel: 'ທີ່ພັກ',
      etc: 'ອື່ນໆ',
    },
  },
  zh: {
    searchPlaceholder: '搜索商家名称、地点、备注',
    adminBtn: '管理',
    refreshLabel: '刷新列表',
    retry: '重试',
    loading: '正在加载商家...',
    loadError: '加载商家列表失败。',
    emptyTitle: '暂无商家',
    emptyDesc: '在独立管理页面添加商家后，将自动显示在这里。',
    emptySavedTitle: '暂无收藏的商家',
    emptySavedDesc: '点击商家卡片上的书签图标即可收藏。',
    noResults: '未找到匹配的商家。',
    call: '拨打',
    map: '地图',
    copyPhone: '复制',
    savePlace: '收藏商家',
    savedPlace: '取消收藏',
    categories: {
      all: '全部',
      saved: '收藏',
      exchange: '换汇',
      food: '美食',
      cafe: '咖啡',
      medical: '医院',
      hotel: '住宿',
      etc: '其他',
    },
  },
  ja: {
    searchPlaceholder: '店名・エリア・メモを検索',
    adminBtn: '管理',
    refreshLabel: '一覧を更新',
    retry: '再試行',
    loading: 'お店を読み込み中...',
    loadError: 'お店の一覧を読み込めませんでした。',
    emptyTitle: '登録されたお店がありません',
    emptyDesc: '管理ページから登録したお店がここに自動で表示されます。',
    emptySavedTitle: 'ブックマークしたお店がありません',
    emptySavedDesc: '気になるお店のブックマークを押して保存できます。',
    noResults: '該当するお店がありません。',
    call: '電話',
    map: '地図',
    copyPhone: 'コピー',
    savePlace: 'お気に入り追加',
    savedPlace: 'お気に入り解除',
    categories: {
      all: 'すべて',
      saved: '保存済み',
      exchange: '両替',
      food: '食事',
      cafe: 'カフェ',
      medical: '病院',
      hotel: '宿泊',
      etc: 'その他',
    },
  },
  vi: {
    searchPlaceholder: 'Tìm tên quán, địa chỉ, ghi chú',
    adminBtn: 'Quản trị',
    refreshLabel: 'Tải lại',
    retry: 'Thử lại',
    loading: 'Đang tải danh sách...',
    loadError: 'Không thể tải danh sách địa điểm.',
    emptyTitle: 'Chưa có địa điểm nào',
    emptyDesc: 'Địa điểm thêm từ trang quản trị riêng sẽ tự động hiển thị tại đây.',
    emptySavedTitle: 'Chưa có địa điểm đã lưu',
    emptySavedDesc: 'Nhấn biểu tượng dấu trang để lưu địa điểm yêu thích.',
    noResults: 'Không tìm thấy kết quả.',
    call: 'Gọi',
    map: 'Bản đồ',
    copyPhone: 'Chép',
    savePlace: 'Lưu địa điểm',
    savedPlace: 'Bỏ lưu',
    categories: {
      all: 'Tất cả',
      saved: 'Đã lưu',
      exchange: 'Đổi tiền',
      food: 'Ăn uống',
      cafe: 'Cà phê',
      medical: 'Y tế',
      hotel: 'Lưu trú',
      etc: 'Khác',
    },
  },
  th: {
    searchPlaceholder: 'ค้นหาชื่อร้าน ที่อยู่ หมายเหตุ',
    adminBtn: 'ผู้ดูแล',
    refreshLabel: 'รีเฟรช',
    retry: 'ลองใหม่',
    loading: 'กำลังโหลดรายการร้าน...',
    loadError: 'ไม่สามารถโหลดรายการร้านได้',
    emptyTitle: 'ยังไม่มีร้านค้า',
    emptyDesc: 'ร้านค้าที่เพิ่มจากหน้าผู้ดูแลจะแสดงที่นี่โดยอัตโนมัติ',
    emptySavedTitle: 'ยังไม่มีร้านที่บันทึกไว้',
    emptySavedDesc: 'แตะไอคอนบุ๊กมาร์กบนการ์ดร้านค้าเพื่อบันทึก',
    noResults: 'ไม่พบร้านค้าที่ค้นหา',
    call: 'โทร',
    map: 'แผนที่',
    copyPhone: 'คัดลอก',
    savePlace: 'บันทึกร้าน',
    savedPlace: 'เลิกบันทึก',
    categories: {
      all: 'ทั้งหมด',
      saved: 'ที่บันทึก',
      exchange: 'แลกเงิน',
      food: 'อาหาร',
      cafe: 'คาเฟ่',
      medical: 'คลินิก',
      hotel: 'ที่พัก',
      etc: 'อื่นๆ',
    },
  },
};

const CATEGORY_KEYS: CategoryFilter[] = [
  'all',
  'saved',
  'exchange',
  'food',
  'cafe',
  'medical',
  'hotel',
  'etc',
];

function getSafeMapHref(place: BusinessPlace): string | null {
  const raw = place.mapUrl?.trim();
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      // fall through to address search
    }
  }
  if (place.address?.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${place.name} ${place.address}`
    )}`;
  }
  return null;
}

export const BusinessesView: React.FC<BusinessesViewProps> = ({ language, onOpenAdmin }) => {
  const [businesses, setBusinesses] = useState<BusinessPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_BUSINESSES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_BUSINESSES_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  const toggleSaved = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const copy = COPY[language] ?? COPY.ko;

  const loadBusinesses = useCallback(async (isManual = false) => {
    if (isManual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const res = await fetch(`/api/businesses?lang=${encodeURIComponent(language)}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as { businesses?: BusinessPlace[] };
      setBusinesses(Array.isArray(data.businesses) ? data.businesses : []);
    } catch {
      setError(copy.loadError);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [copy.loadError, language]);

  useEffect(() => {
    loadBusinesses(false);
  }, [loadBusinesses]);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const activeSavedCount = useMemo(
    () => businesses.filter((b) => savedSet.has(b.id)).length,
    [businesses, savedSet]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return businesses
      .filter((b) => {
        if (category === 'all') return true;
        if (category === 'saved') return savedSet.has(b.id);
        return b.category === category;
      })
      .filter((b) => {
        if (!q) return true;
        return [b.name, b.address, b.note, b.phone, ...(b.tags ?? [])]
          .filter(Boolean)
          .some((v) => (v ?? '').toLowerCase().includes(q));
      })
      .sort((a, b) => {
        const aSaved = savedSet.has(a.id);
        const bSaved = savedSet.has(b.id);
        if (aSaved !== bSaved) return aSaved ? -1 : 1;
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }, [businesses, category, query, savedSet]);

  const handleCopyPhone = async (id: string, phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="h-full flex flex-col gap-2 lg:gap-2.5 overflow-hidden">
      {/* Top Search & Refresh Row */}
      <div className="clay-cavity rounded-[20px] p-1.5 flex items-center gap-1.5 shrink-0">
        <div className="clay-tile flex-1 rounded-[14px] px-2.5 h-9 flex items-center gap-2 min-w-0">
          <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full bg-transparent text-xs lg:text-[13px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none min-w-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => loadBusinesses(true)}
          disabled={refreshing || loading}
          aria-label={copy.refreshLabel}
          title={copy.refreshLabel}
          className="clay-tile w-9 h-9 rounded-[14px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#4F6EF7] dark:hover:text-[#86A0FF] shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#4F6EF7] dark:text-[#86A0FF]' : ''}`} />
        </button>

        <button
          type="button"
          onClick={onOpenAdmin}
          aria-label={copy.adminBtn}
          title={copy.adminBtn}
          className="clay-key-op h-9 px-2.5 rounded-[14px] text-[11px] lg:text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>{copy.adminBtn}</span>
        </button>
      </div>

      {/* Category Filter Strip (Includes Saved Bookmarks chip with count) */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 shrink-0 h-8 lg:h-9 no-scrollbar">
        {CATEGORY_KEYS.map((cat) => {
          const active = category === cat;
          const isSavedTab = cat === 'saved';
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-xl text-[11px] lg:text-xs font-semibold whitespace-nowrap shrink-0 h-7 lg:h-8 flex items-center gap-1 transition-all ${
                active
                  ? 'clay-gradient-blue text-white'
                  : 'clay-tile text-slate-600 dark:text-slate-300'
              }`}
            >
              {isSavedTab && (
                <Bookmark
                  className={`w-3 h-3 ${
                    active
                      ? 'fill-white text-white'
                      : activeSavedCount > 0
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
              )}
              <span>{copy.categories[cat]}</span>
              {isSavedTab && activeSavedCount > 0 && (
                <span
                  className={`font-num text-[10px] font-bold px-1.5 rounded-md ${
                    active
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-200'
                  }`}
                >
                  {activeSavedCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Business List Area (1-col mobile, 2-col desktop grid) */}
      <div className="flex-1 min-h-0 clay-cavity rounded-[22px] p-2.5 lg:p-3 overflow-hidden">
        <div className="h-full overflow-y-auto pr-0.5">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-2 text-slate-500 dark:text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin text-[#5874F5] dark:text-[#86A0FF]" />
              <p className="text-xs">{copy.loading}</p>
            </div>
          ) : error ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-5 gap-3">
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              <button
                type="button"
                onClick={() => loadBusinesses(false)}
                className="clay-gradient-blue text-white px-4 py-2 rounded-xl text-xs font-bold"
              >
                {copy.retry}
              </button>
            </div>
          ) : businesses.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-5 gap-3">
              <div className="w-12 h-12 rounded-2xl clay-tile flex items-center justify-center text-[#5874F5] dark:text-[#86A0FF]">
                <Store className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{copy.emptyTitle}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{copy.emptyDesc}</p>
              </div>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="clay-key-op px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[38px]"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{copy.adminBtn}</span>
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-5 gap-2.5 text-slate-500 dark:text-slate-400">
              {category === 'saved' && !query.trim() ? (
                <>
                  <div className="w-11 h-11 rounded-2xl clay-tile flex items-center justify-center text-amber-400">
                    <Bookmark className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {copy.emptySavedTitle}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
                    {copy.emptySavedDesc}
                  </p>
                </>
              ) : (
                <p className="text-xs">{copy.noResults}</p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 lg:gap-2.5">
              {filtered.map((place) => {
                const mapHref = getSafeMapHref(place);
                const metaParts = [copy.categories[place.category], place.hours].filter(Boolean);
                const isSaved = savedSet.has(place.id);

                return (
                  <article
                    key={place.id}
                    className={`rounded-[16px] lg:rounded-[18px] p-3 lg:p-3.5 space-y-2 flex flex-col justify-between ${
                      place.pinned || isSaved ? 'clay-row-active' : 'clay-tile'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            {place.pinned && (
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                            )}
                            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                              {place.name}
                            </h3>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {metaParts.join(' · ')}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSaved(place.id)}
                          aria-label={isSaved ? copy.savedPlace : copy.savePlace}
                          title={isSaved ? copy.savedPlace : copy.savePlace}
                          className="clay-tile w-8 h-8 rounded-xl flex items-center justify-center shrink-0 hover:scale-[1.04]"
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 transition-colors ${
                              isSaved
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-400 dark:text-slate-500 hover:text-amber-400'
                            }`}
                          />
                        </button>
                      </div>

                      {(place.address || place.note) && (
                        <div className="space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                          {place.address && <p className="truncate">{place.address}</p>}
                          {place.note && (
                            <p className="text-slate-500 dark:text-slate-400 line-clamp-2">
                              {place.note}
                            </p>
                          )}
                        </div>
                      )}

                      {place.tags && place.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold text-[#4F6EF7] dark:text-[#96AEFF]">
                          {place.tags.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => setQuery(tag)}
                              className="bg-blue-50/90 dark:bg-[#4F6EF7]/20 hover:bg-blue-100 dark:hover:bg-[#4F6EF7]/30 px-2 py-0.5 rounded-md transition-colors"
                            >
                              #{tag}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {(place.phone || mapHref) && (
                      <div className="flex items-center gap-1.5 pt-1">
                        {place.phone && (
                          <>
                            <a
                              href={`tel:${place.phone.replace(/[^+\d]/g, '')}`}
                              className="clay-gradient-blue text-white px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap"
                            >
                              <Phone className="w-3 h-3" />
                              <span>{copy.call}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyPhone(place.id, place.phone!)}
                              className="clay-key-op px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap"
                            >
                              {copiedId === place.id ? (
                                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>{copy.copyPhone}</span>
                            </button>
                          </>
                        )}

                        {mapHref && (
                          <a
                            href={mapHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="clay-key-op px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap"
                          >
                            <MapPin className="w-3 h-3" />
                            <span>{copy.map}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
