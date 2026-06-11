import { useState, useMemo, useCallback, useEffect } from "react";

// ─────────────────────────────────────────────
// MOCK DATA & CONSTANTS
// ─────────────────────────────────────────────
const REGIONS_ORDER = ["광주", "목포", "여수", "순천", "송하", "광양", "해남", "나주", "광산"];

const today = new Date();
const y = today.getFullYear();
const m = today.getMonth();

function d(day, extra = {}) {
  return { date: `${y}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`, ...extra };
}

const initVehicles = [
  { id: 1, type: "external", plate: "12가3456", phone: "010-1234-5678", purpose: "납품", company: "삼성물산", date: d(3).date, time: "09:00", check1: true, check2: false, itemLinked: false },
  { id: 2, type: "external", plate: "34나5678", phone: "010-9876-5432", purpose: "방문", company: "홍길동", date: d(3).date, time: "10:30", check1: true, check2: true, itemLinked: true },
  { id: 3, type: "internal", plate: "56다7890", phone: "010-1111-2222", department: "대학부", meeting: "수련회", region: "목포", date: d(3).date, time: "14:00", check1: false, check2: false, itemLinked: false },
  { id: 4, type: "internal", plate: "78라9012", phone: "010-3333-4444", department: "남선교회", meeting: "정기모임", region: "여수", date: d(3).date, time: "16:00", check1: true, check2: false, itemLinked: false },
  { id: 5, type: "external", plate: "90마1234", phone: "010-5555-6666", purpose: "견적", company: "LG전자", date: d(5).date, time: "11:00", check1: false, check2: false, itemLinked: false },
  { id: 6, type: "internal", plate: "11바2345", phone: "010-7777-8888", department: "청년부", meeting: "예배", region: "순천", date: d(5).date, time: "13:00", check1: true, check2: true, itemLinked: false },
  { id: 7, type: "internal", plate: "22사3456", phone: "010-9999-0000", department: "여전도회", meeting: "정기총회", region: "광주", date: d(7).date, time: "10:00", check1: false, check2: false, itemLinked: false },
  { id: 8, type: "external", plate: "33아4567", phone: "010-1212-3434", purpose: "수리", company: "하나전기", date: d(10).date, time: "09:30", check1: false, check2: false, itemLinked: false },
  { id: 9, type: "internal", plate: "44자5678", phone: "010-5656-7878", department: "장년부", meeting: "수요예배", region: "나주", date: d(10).date, time: "19:00", check1: true, check2: false, itemLinked: false },
  { id: 10, type: "internal", plate: "55차6789", phone: "010-9090-1212", department: "찬양팀", meeting: "연습", region: "광산", date: d(12).date, time: "15:00", check1: false, check2: false, itemLinked: false },
  { id: 11, type: "external", plate: "66카7890", phone: "010-3434-5656", purpose: "청소", company: "클린업", date: d(15).date, time: "08:00", check1: true, check2: true, itemLinked: false },
  { id: 12, type: "internal", plate: "77타8901", phone: "010-7878-9090", department: "소년부", meeting: "캠프", region: "송하", date: d(15).date, time: "12:00", check1: true, check2: false, itemLinked: true },
  { id: 13, type: "internal", plate: "88파9012", phone: "010-2222-3333", department: "유치부", meeting: "생일잔치", region: "광양", date: d(18).date, time: "11:00", check1: false, check2: false, itemLinked: false },
  { id: 14, type: "external", plate: "99하0123", phone: "010-4444-5555", purpose: "검침", company: "한국가스", date: d(20).date, time: "10:00", check1: false, check2: false, itemLinked: false },
  { id: 15, type: "internal", plate: "10거1234", phone: "010-6666-7777", department: "중고등부", meeting: "수련회", region: "해남", date: d(22).date, time: "13:00", check1: false, check2: false, itemLinked: false },
];

const initItems = [
  { id: 1, name: "접이식 의자", category: "equipment", totalQty: 50, unit: "개" },
  { id: 2, name: "원형 테이블", category: "equipment", totalQty: 10, unit: "개" },
  { id: 3, name: "마이크 세트", category: "equipment", totalQty: 5, unit: "세트" },
  { id: 4, name: "빔프로젝터", category: "equipment", totalQty: 3, unit: "대" },
  { id: 5, name: "A4 용지", category: "consumable", totalQty: 200, unit: "묶음" },
  { id: 6, name: "커피믹스", category: "consumable", totalQty: 100, unit: "개" },
  { id: 7, name: "생수 박스", category: "consumable", totalQty: 20, unit: "박스" },
];

const initItemHistory = [
  { id: 1, itemId: 1, action: "rent", qty: 10, borrower: "홍길동", phone: "010-9876-5432", vehicleId: 2, date: d(3).date, time: "10:35", returnDate: d(5).date, status: "returned", note: "" },
  { id: 2, itemId: 3, action: "rent", qty: 2, borrower: "김철수", phone: "010-1111-2222", vehicleId: null, date: d(5).date, time: "13:10", returnDate: d(7).date, status: "renting", note: "" },
  { id: 3, itemId: 5, action: "stock_in", qty: 50, borrower: "", phone: "", vehicleId: null, date: d(1).date, time: "09:00", returnDate: "", status: "completed", note: "정기입고" },
  { id: 4, itemId: 2, action: "rent", qty: 3, borrower: "이영희", phone: "010-3333-4444", vehicleId: null, date: d(7).date, time: "10:05", returnDate: d(8).date, status: "lost", note: "분실신고" },
  { id: 5, itemId: 7, action: "stock_in", qty: 10, borrower: "", phone: "", vehicleId: null, date: d(10).date, time: "11:00", returnDate: "", status: "completed", note: "주문입고" },
];

// ─────────────────────────────────────────────
// CUSTOM SVG ICONS
// ─────────────────────────────────────────────
const Icons = {
  Car: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" />
      <path d="M9 17h6" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  ),
  Calendar: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Settings: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Download: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  Plus: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  ArrowLeft: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  Package: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
      <polygon points="12 22.08 12 12 3 6.92 3 17.02 12 22.08" />
      <polygon points="12 22.08 12 12 21 6.92 21 17.02 12 22.08" />
      <polygon points="12 12 3 6.92 12 1.84 21 6.92 12 12" />
    </svg>
  ),
  Search: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Sheet: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="3" y1="15" x2="21" y2="15" />
      <line x1="9" y1="3" x2="9" y2="21" />
      <line x1="15" y1="3" x2="15" y2="21" />
    </svg>
  )
};

// ─────────────────────────────────────────────
// EXCEL THEME COLOR PALETTE (STYLE DICTIONARY)
// ─────────────────────────────────────────────
const ExcelStyle = {
  headerBg: "#107c41", // Excel Green
  headerText: "#ffffff",
  borderLight: "#e1e1e1", // Excel 격자 회색
  borderDark: "#c0c0c0",
  cellSelectedBg: "#e9f5ed",
  zebraBg: "#f9fbf9",
  textMain: "#333333",
  fontFamily: "Segoe UI, -apple-system, BlinkMacSystemFont, 'Malgun Gothic', '맑은 고딕', sans-serif"
};

// ─────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────
function normalizePlate(v) { return v.replace(/[\s\-]/g, "").toUpperCase(); }

function sortRegion(a, b) {
  const ai = REGIONS_ORDER.indexOf(a.region);
  const bi = REGIONS_ORDER.indexOf(b.region);
  if (ai === -1 && bi === -1) return 0;
  if (ai === -1) return 1;
  if (bi === -1) return -1;
  return ai - bi;
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${y}.${m}.${d}`;
}

function getCheckColor(v) {
  if (v.check1 && v.check2) return "#eafaf1"; // 완료 연초록
  if (v.check1) return "#fffdeb"; // 상황실 완료 연노랑
  return "transparent";
}

function exportCSV(vehicles, label) {
  const header = ["유형", "차량번호", "전화번호", "용무/부서", "날짜", "시간", "지역", "상황실", "지하1층", "물품연동"];
  const rows = vehicles.map(v => [
    v.type === "internal" ? "내부" : "외부",
    v.plate,
    v.phone || "",
    v.type === "external" ? (v.purpose || "") : (v.department || ""),
    v.date,
    v.time || "",
    v.region || "",
    v.check1 ? "✓" : "",
    v.check2 ? "✓" : "",
    v.itemLinked ? "✓" : "",
  ]);
  const csv = [header, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `주차예약_현황_${label}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─────────────────────────────────────────────
// COMMON COMPONENTS
// ─────────────────────────────────────────────
function Badge({ children, color = "gray" }) {
  const colors = {
    green: { bg: "#e2f0d9", color: "#385723", border: "#c5e0b4" },
    yellow: { bg: "#fff2cc", color: "#7f6000", border: "#ffd966" },
    red: { bg: "#fce4d6", color: "#c65911", border: "#f8cbad" },
    blue: { bg: "#ddebf7", color: "#1f4e78", border: "#b4c6e7" },
    gray: { bg: "#f2f2f2", color: "#595959", border: "#d9d9d9" },
    purple: { bg: "#f2ebf7", color: "#601f78", border: "#d3b4e7" },
    orange: { bg: "#fdf2e9", color: "#a04000", border: "#f5cba7" },
  };
  const s = colors[color] || colors.gray;
  return (
    <span style={{ 
      background: s.bg, 
      color: s.color, 
      border: `1px solid ${s.border}`, 
      borderRadius: "2px", 
      padding: "2px 6px", 
      fontSize: "11px", 
      fontWeight: "bold", 
      whiteSpace: "nowrap",
      fontFamily: ExcelStyle.fontFamily
    }}>
      {children}
    </span>
  );
}

function Btn({ children, onClick, variant = "default", small, style: extraStyle, disabled }) {
  const base = {
    border: `1px solid ${ExcelStyle.borderDark}`,
    background: "#ffffff",
    color: ExcelStyle.textMain,
    borderRadius: "2px",
    padding: small ? "4px 8px" : "6px 12px",
    fontSize: small ? "11px" : "12px",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    fontWeight: "500",
    transition: "all 0.1s",
    whiteSpace: "nowrap",
    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
    fontFamily: ExcelStyle.fontFamily,
    ...extraStyle,
  };
  if (variant === "primary") {
    base.background = ExcelStyle.headerBg;
    base.color = "#ffffff";
    base.borderColor = ExcelStyle.headerBg;
  }
  if (variant === "danger") {
    base.background = "#fff";
    base.color = "#c00000";
    base.borderColor = "#ffc7ce";
  }
  if (variant === "success") {
    base.background = "#107c41";
    base.color = "#fff";
    base.borderColor = "#107c41";
  }
  return <button style={base} onClick={disabled ? undefined : onClick}>{children}</button>;
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "60px", overflowY: "auto" }}>
      <div style={{ 
        background: "#ffffff", 
        borderRadius: "4px", 
        border: `1px solid ${ExcelStyle.borderDark}`, 
        width: wide ? "800px" : "500px", 
        maxWidth: "96vw", 
        marginBottom: "60px",
        boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
        fontFamily: ExcelStyle.fontFamily
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", background: "#f3f3f3", borderBottom: `1px solid ${ExcelStyle.borderLight}` }}>
          <span style={{ fontWeight: "bold", fontSize: "13px", color: ExcelStyle.textMain, display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "3px", height: "12px", background: ExcelStyle.headerBg, display: "inline-block" }}></span>
            {title}
          </span>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#666", fontSize: "18px", lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: "16px" }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div style={{ marginBottom: "12px" }}>
      <label style={{ display: "block", fontSize: "11px", color: "#555", marginBottom: "4px", fontWeight: "bold" }}>
        {label}{required && <span style={{ color: "#c00000", marginLeft: "2px" }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  border: `1px solid ${ExcelStyle.borderLight}`,
  borderRadius: "2px",
  padding: "5px 8px",
  fontSize: "12px",
  background: "#ffffff",
  color: ExcelStyle.textMain,
  boxSizing: "border-box",
  fontFamily: ExcelStyle.fontFamily,
};

// ─────────────────────────────────────────────
// VEHICLE FORM MODAL
// ─────────────────────────────────────────────
function VehicleFormModal({ onClose, onSave, initial, preDate }) {
  const [tab, setTab] = useState(initial?.type || "external");
  const [form, setForm] = useState({
    plate: "", phone: "", purpose: "", company: "",
    date: preDate || d(today.getDate()).date,
    time: "09:00",
    department: "", meeting: "", region: "광주", ...initial,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = () => {
    if (!form.plate) {
      alert("차량번호를 입력해주세요.");
      return;
    }
    onSave({ ...form, plate: normalizePlate(form.plate), type: tab, check1: initial?.check1 || false, check2: initial?.check2 || false, itemLinked: initial?.itemLinked || false, id: initial?.id || Date.now() });
    onClose();
  };

  return (
    <Modal title={initial ? "차량 정보 수정 (수정 후 저장)" : "새로운 예약 데이터 입력"} onClose={onClose}>
      <div style={{ display: "flex", gap: "2px", marginBottom: "14px", borderBottom: `1px solid ${ExcelStyle.borderLight}`, paddingBottom: "8px" }}>
        {["external", "internal"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ 
            flex: 1, 
            padding: "6px", 
            fontSize: "12px", 
            fontWeight: "bold", 
            border: `1px solid ${tab === t ? ExcelStyle.headerBg : ExcelStyle.borderLight}`, 
            borderBottom: tab === t ? `2px solid ${ExcelStyle.headerBg}` : `1px solid ${ExcelStyle.borderLight}`,
            borderRadius: "2px 2px 0 0", 
            background: tab === t ? "#f3f9f5" : "#ffffff", 
            color: tab === t ? ExcelStyle.headerBg : "#555", 
            cursor: "pointer" 
          }}>
            {t === "external" ? "외부 차량 (External)" : "내부 성도 차량 (Internal)"}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
        <Field label="차량번호" required>
          <input style={inputStyle} value={form.plate} onChange={e => set("plate", e.target.value)} placeholder="예: 12가3456" />
        </Field>
        <Field label="전화번호">
          <input style={inputStyle} value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="010-0000-0000" />
        </Field>
        <Field label="예약 일자" required>
          <input type="date" style={inputStyle} value={form.date} onChange={e => set("date", e.target.value)} />
        </Field>
        <Field label="진입 예정시간">
          <input type="time" style={inputStyle} value={form.time} onChange={e => set("time", e.target.value)} />
        </Field>
        {tab === "external" ? (
          <>
            <Field label="내방 용무"><input style={inputStyle} value={form.purpose} onChange={e => set("purpose", e.target.value)} placeholder="예: 물품 납품, 시설 점검 등" /></Field>
            <Field label="방문처 / 이름"><input style={inputStyle} value={form.company} onChange={e => set("company", e.target.value)} placeholder="예: 삼성물산 홍길동" /></Field>
          </>
        ) : (
          <>
            <Field label="소속 지역" required>
              <select style={inputStyle} value={form.region} onChange={e => set("region", e.target.value)}>
                {REGIONS_ORDER.map(r => <option key={r} value={r}>{r}</option>)}
                <option value="기타">기타</option>
              </select>
            </Field>
            <Field label="소속 부서">
              <input style={inputStyle} value={form.department} onChange={e => set("department", e.target.value)} placeholder="예: 남선교회, 대학부 등" />
            </Field>
            <div style={{ gridColumn: "span 2" }}>
              <Field label="행사명 / 모임 내용">
                <input style={inputStyle} value={form.meeting} onChange={e => set("meeting", e.target.value)} placeholder="예: 정기예배 주차 위원회 준비" />
              </Field>
            </div>
          </>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px", marginTop: "16px", borderTop: `1px solid ${ExcelStyle.borderLight}`, paddingTop: "12px" }}>
        <Btn onClick={onClose}>취소</Btn>
        <Btn variant="primary" onClick={save}>셀 저장 (Save)</Btn>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// SPREADSHEET MAIN TABLE PAGE (EXCEL STYLE GRID)
// ─────────────────────────────────────────────
function DayDetailPage({ dateStr, vehicles, setVehicles, onBack, onCheck, onEdit, onDelete, onAdd, onLinkItem }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const dayVehicles = useMemo(() => {
    let list = vehicles.filter(v => v.date === dateStr);
    list = [...list].sort((a, b) => {
      if (a.type !== b.type) return a.type === "internal" ? -1 : 1;
      if (a.type === "internal") return sortRegion(a, b);
      return (a.time || "").localeCompare(b.time || "");
    });
    if (typeFilter !== "all") list = list.filter(v => v.type === typeFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(v => 
        v.plate.toLowerCase().includes(q) || 
        (v.phone || "").includes(q) || 
        (v.company || "").toLowerCase().includes(q) ||
        (v.department || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [vehicles, dateStr, search, typeFilter]);

  const toggleLinkItem = (v) => {
    onLinkItem(v);
  };

  return (
    <div style={{ fontFamily: ExcelStyle.fontFamily, background: "#f5f5f5", minHeight: "100vh" }}>
      {/* Excel Sheet Menu bar */}
      <div style={{ background: "#ffffff", borderBottom: `1px solid ${ExcelStyle.borderDark}`, padding: "8px 16px", display: "flex", alignItems: "center", gap: "10px", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={onBack} style={{ background: "none", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px", padding: "5px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: ExcelStyle.textMain, fontSize: "11px" }}>
          <Icons.ArrowLeft />
          달력 홈
        </button>
        <div style={{ height: "16px", width: "1px", background: ExcelStyle.borderDark }} />
        <span style={{ fontWeight: "bold", fontSize: "13px", color: ExcelStyle.headerBg, display: "flex", alignItems: "center", gap: "6px" }}>
          <Icons.Sheet />
          {formatDate(dateStr)} 데이터 시트 ({dayVehicles.length}행)
        </span>

        <div style={{ flex: 1 }} />
        
        {/* Search Input styled like Formula bar */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px", background: "#f9f9f9", border: `1px solid ${ExcelStyle.borderLight}`, padding: "2px 8px", borderRadius: "2px" }}>
          <Icons.Search />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="차량번호/소속/전화번호 검색..." style={{ border: "none", background: "transparent", outline: "none", fontSize: "11px", width: "160px" }} />
        </div>

        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ ...inputStyle, width: "70px", padding: "3px 4px", fontSize: "11px" }}>
          <option value="all">전체</option>
          <option value="internal">내부</option>
          <option value="external">외부</option>
        </select>

        <Btn small onClick={() => exportCSV(dayVehicles, dateStr)}><Icons.Download />내보내기 (CSV)</Btn>
        <Btn small variant="primary" onClick={onAdd}><Icons.Plus />행 삽입</Btn>
      </div>

      <div style={{ padding: "12px", overflowX: "auto" }}>
        {/* Spreadsheet Sheet Grid */}
        <div style={{ background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "12px", tableLayout: "fixed" }}>
            <thead>
              <tr style={{ background: "#eaeaea", borderBottom: `1px solid ${ExcelStyle.borderDark}` }}>
                <th style={{ width: "35px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 2px", color: "#666", fontSize: "10px", textAlign: "center", fontWeight: "normal" }}>행</th>
                <th style={{ width: "55px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "center", fontWeight: "bold" }}>유형</th>
                <th style={{ width: "95px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "left", fontWeight: "bold" }}>차량번호</th>
                <th style={{ width: "110px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "left", fontWeight: "bold" }}>연락처</th>
                <th style={{ width: "150px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "left", fontWeight: "bold" }}>용무 / 부서 (모임명)</th>
                <th style={{ width: "65px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "center", fontWeight: "bold" }}>진입시간</th>
                <th style={{ width: "65px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "center", fontWeight: "bold" }}>지정지역</th>
                <th style={{ width: "80px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "center", fontWeight: "bold" }}>상황실 확인</th>
                <th style={{ width: "80px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "center", fontWeight: "bold" }}>지하1F 확인</th>
                <th style={{ width: "60px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px 4px", color: "#333", textAlign: "center", fontWeight: "bold" }}>대여연동</th>
                <th style={{ width: "90px", padding: "6px 4px", color: "#333", textAlign: "center", fontWeight: "bold" }}>셀 작업</th>
              </tr>
            </thead>
            <tbody>
              {dayVehicles.length === 0 ? (
                <tr>
                  <td colSpan={11} style={{ padding: "40px", textAlign: "center", color: "#999999", borderBottom: `1px solid ${ExcelStyle.borderLight}` }}>
                    검색 결과 또는 행 데이터가 비어 있습니다.
                  </td>
                </tr>
              ) : (
                dayVehicles.map((v, i) => {
                  const checkColor = getCheckColor(v);
                  return (
                    <tr key={v.id} style={{ 
                      background: checkColor || (i % 2 === 1 ? ExcelStyle.zebraBg : "#ffffff"), 
                      borderBottom: `1px solid ${ExcelStyle.borderLight}`, 
                      transition: "background 0.1s" 
                    }}
                    onMouseEnter={e => {if(!checkColor) e.currentTarget.style.background = "#f2f7f4"}}
                    onMouseLeave={e => {if(!checkColor) e.currentTarget.style.background = (i % 2 === 1 ? ExcelStyle.zebraBg : "#ffffff")}}
                    >
                      {/* 행 번호 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", textAlign: "center", color: "#777", background: "#f6f6f6", fontSize: "10px" }}>{i + 1}</td>
                      
                      {/* 유형 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", textAlign: "center" }}>
                        <Badge color={v.type === "internal" ? "blue" : "purple"}>
                          {v.type === "internal" ? "내부" : "외부"}
                        </Badge>
                      </td>
                      
                      {/* 차량번호 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", fontWeight: "bold", color: "#111" }}>{v.plate}</td>
                      
                      {/* 연락처 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", color: "#555" }}>{v.phone || "-"}</td>
                      
                      {/* 상세 내역 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {v.type === "external" ? (
                          <span>
                            <span style={{ color: "#854d0e", fontWeight: "bold" }}>[{v.purpose || "방문"}]</span> {v.company || ""}
                          </span>
                        ) : (
                          <span>
                            <span style={{ color: "#1e40af", fontWeight: "bold" }}>[{v.department || "성도"}]</span> {v.meeting || ""}
                          </span>
                        )}
                      </td>
                      
                      {/* 시간 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", textAlign: "center", color: "#444" }}>{v.time || "-"}</td>
                      
                      {/* 소속지역 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", textAlign: "center" }}>
                        {v.type === "internal" && v.region ? <Badge color="gray">{v.region}</Badge> : <span style={{ color: "#ccc" }}>-</span>}
                      </td>
                      
                      {/* 상황실 체크 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", textAlign: "center" }}>
                        <button 
                          onClick={() => onCheck(v.id, "check1")} 
                          style={{ 
                            background: v.check1 ? "#ffeb9c" : "#f2f2f2", 
                            border: `1px solid ${v.check1 ? "#ffc720" : "#d3d3d3"}`, 
                            borderRadius: "2px", 
                            padding: "2px 6px", 
                            cursor: "pointer", 
                            fontSize: "10px", 
                            fontWeight: "bold", 
                            color: v.check1 ? "#9c6500" : "#555" 
                          }}
                        >
                          {v.check1 ? "✓ 완료" : "미확인"}
                        </button>
                      </td>
                      
                      {/* 지하1층 체크 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", textAlign: "center" }}>
                        {v.type === "internal" ? (
                          <button 
                            onClick={() => onCheck(v.id, "check2")} 
                            style={{ 
                              background: v.check2 ? "#c6efce" : "#f2f2f2", 
                              border: `1px solid ${v.check2 ? "#3fc060" : "#d3d3d3"}`, 
                              borderRadius: "2px", 
                              padding: "2px 6px", 
                              cursor: "pointer", 
                              fontSize: "10px", 
                              fontWeight: "bold", 
                              color: v.check2 ? "#006100" : "#555" 
                            }}
                          >
                            {v.check2 ? "✓ 완료" : "미확인"}
                          </button>
                        ) : <span style={{ color: "#ccc" }}>-</span>}
                      </td>
                      
                      {/* 물품 대여 */}
                      <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "6px", textAlign: "center" }}>
                        <button 
                          onClick={() => toggleLinkItem(v)} 
                          title="대여 대장 연동" 
                          style={{ 
                            background: v.itemLinked ? "#e2f0d9" : "transparent", 
                            border: `1px solid ${v.itemLinked ? "#385723" : "#d9d9d9"}`, 
                            borderRadius: "2px", 
                            padding: "2px 4px", 
                            cursor: "pointer", 
                            fontSize: "10px", 
                            color: v.itemLinked ? "#385723" : "#777",
                            display: "inline-flex",
                            alignItems: "center"
                          }}
                        >
                          <Icons.Package />
                        </button>
                      </td>
                      
                      {/* 관리 */}
                      <td style={{ padding: "6px", textAlign: "center" }}>
                        <div style={{ display: "flex", gap: "2px", justifyContent: "center" }}>
                          <button onClick={() => onEdit(v)} style={{ background: "#ffffff", border: "1px solid #c0c0c0", borderRadius: "2px", padding: "1px 4px", cursor: "pointer", fontSize: "10px", color: "#333" }}>수정</button>
                          <button onClick={() => onDelete(v.id)} style={{ background: "#ffffff", border: "1px solid #ffc7ce", borderRadius: "2px", padding: "1px 4px", cursor: "pointer", fontSize: "10px", color: "#9c0006" }}>삭제</button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{ padding: "0 16px 16px", display: "flex", gap: "16px", fontSize: "11px", color: "#555" }}>
        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><span style={{ width: "12px", height: "12px", background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "1px" }} />미확인 차량</span>
        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><span style={{ width: "12px", height: "12px", background: "#fffdeb", border: "1px solid #ffd966", borderRadius: "1px" }} />상황실 확인 완료</span>
        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><span style={{ width: "12px", height: "12px", background: "#eafaf1", border: "1px solid #a3e4d7", borderRadius: "1px" }} />상황실 + 지하1층 확인 완료 (최종)</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CALENDAR VIEW COMPONENT
// ─────────────────────────────────────────────
function CalendarView({ year, month, vehicles, onDateClick, onPrev, onNext, onViewAllSheet }) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];

  const countsByDate = useMemo(() => {
    const map = {};
    vehicles.forEach(v => {
      if (!map[v.date]) map[v.date] = { internal: 0, external: 0 };
      map[v.date][v.type]++;
    });
    return map;
  }, [vehicles]);

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const todayDay = today.getFullYear() === year && today.getMonth() === month ? today.getDate() : -1;

  return (
    <div style={{ background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, padding: "16px", borderRadius: "4px", boxShadow: "0 2px 6px rgba(0,0,0,0.05)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <button onClick={onPrev} style={{ background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px", padding: "4px 8px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}>‹</button>
          <span style={{ fontWeight: "bold", fontSize: "14px", color: ExcelStyle.textMain }}>{year}년 {month + 1}월 달력</span>
          <button onClick={onNext} style={{ background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px", padding: "4px 8px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}>›</button>
        </div>
        <div style={{ display: "flex", gap: "4px" }}>
          <Btn small onClick={onViewAllSheet} style={{ borderColor: ExcelStyle.headerBg, color: ExcelStyle.headerBg }}>
            <Icons.Sheet />월간 시트 전체 보기
          </Btn>
          <Btn small onClick={() => exportCSV(vehicles.filter(v => v.date.startsWith(`${year}-${String(month+1).padStart(2,"0")}`)), `${year}-${month+1}`)}>
            <Icons.Download />월간 백업 (.csv)
          </Btn>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1px", background: ExcelStyle.borderDark, border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px", overflow: "hidden" }}>
        {dayNames.map((d, i) => (
          <div key={d} style={{ background: "#eaeaea", padding: "6px 4px", textAlign: "center", fontSize: "11px", fontWeight: "bold", color: i === 0 ? "#c00000" : i === 6 ? "#002060" : ExcelStyle.textMain }}>
            {d}요일
          </div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} style={{ background: "#f9f9f9", minHeight: "85px" }} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const counts = countsByDate[dateStr] || { internal: 0, external: 0 };
          const total = counts.internal + counts.external;
          const isToday = day === todayDay;
          const dow = (firstDay + day - 1) % 7;
          return (
            <div 
              key={day} 
              onClick={() => onDateClick(dateStr)} 
              style={{ 
                background: isToday ? "#f2f9f5" : "#ffffff", 
                minHeight: "85px", 
                padding: "6px", 
                cursor: "pointer", 
                borderTop: isToday ? `3px solid ${ExcelStyle.headerBg}` : "none", 
                transition: "background 0.1s",
                position: "relative"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#f4f4f4"}
              onMouseLeave={e => e.currentTarget.style.background = isToday ? "#f2f9f5" : "#ffffff"}
            >
              <div style={{ 
                fontSize: "12px", 
                fontWeight: "bold", 
                color: isToday ? ExcelStyle.headerBg : dow === 0 ? "#c00000" : dow === 6 ? "#002060" : ExcelStyle.textMain, 
                marginBottom: "4px" 
              }}>
                {day}
                {isToday && <span style={{ fontSize: "9px", background: ExcelStyle.headerBg, color: "#fff", padding: "1px 3px", borderRadius: "2px", marginLeft: "4px" }}>오늘</span>}
              </div>
              {total > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  {counts.internal > 0 && (
                    <div style={{ background: "#ddebf7", color: "#1f4e78", border: "1px solid #b4c6e7", borderRadius: "1px", padding: "1px 4px", fontSize: "10px", fontWeight: "bold" }}>
                      내부 {counts.internal}대
                    </div>
                  )}
                  {counts.external > 0 && (
                    <div style={{ background: "#f2ebf7", color: "#601f78", border: "1px solid #d3b4e7", borderRadius: "1px", padding: "1px 4px", fontSize: "10px", fontWeight: "bold" }}>
                      외부 {counts.external}대
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SPREADSHEET VEHICLES ALL-VIEW (월간 전체 데이터 시트)
// ─────────────────────────────────────────────
function MonthAllSheetPage({ year, month, vehicles, setVehicles, onBack, onEdit, onDelete }) {
  const [search, setSearch] = useState("");
  const monthStr = `${year}-${String(month+1).padStart(2,"0")}`;

  const monthVehicles = useMemo(() => {
    let list = vehicles.filter(v => v.date.startsWith(monthStr));
    list = [...list].sort((a,b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(v => 
        v.plate.toLowerCase().includes(q) || 
        (v.phone || "").includes(q) || 
        (v.company || "").toLowerCase().includes(q) ||
        (v.department || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [vehicles, monthStr, search]);

  const handleCheck = (id, field) => {
    setVehicles(vs => vs.map(v => v.id === id ? { ...v, [field]: !v[field] } : v));
  };

  return (
    <div style={{ fontFamily: ExcelStyle.fontFamily, background: "#f5f5f5", minHeight: "100vh" }}>
      <div style={{ background: "#ffffff", borderBottom: `1px solid ${ExcelStyle.borderDark}`, padding: "8px 16px", display: "flex", alignItems: "center", gap: "10px", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={onBack} style={{ background: "none", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px", padding: "5px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: ExcelStyle.textMain, fontSize: "11px" }}>
          <Icons.ArrowLeft />
          달력 홈
        </button>
        <div style={{ height: "16px", width: "1px", background: ExcelStyle.borderDark }} />
        <span style={{ fontWeight: "bold", fontSize: "13px", color: ExcelStyle.headerBg }}>
          📊 {year}년 {month+1}월 전체 통합 그리드 ({monthVehicles.length}행)
        </span>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", alignItems: "center", gap: "4px", background: "#f9f9f9", border: `1px solid ${ExcelStyle.borderLight}`, padding: "2px 8px", borderRadius: "2px" }}>
          <Icons.Search />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="월간 데이터 통합 필터..." style={{ border: "none", background: "transparent", outline: "none", fontSize: "11px", width: "180px" }} />
        </div>
        <Btn small onClick={() => exportCSV(monthVehicles, `통합_${monthStr}`)}><Icons.Download />통합 내보내기</Btn>
      </div>

      <div style={{ padding: "12px", overflowX: "auto" }}>
        <div style={{ background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "11px", tableLayout: "fixed" }}>
            <thead>
              <tr style={{ background: "#eaeaea", borderBottom: `1px solid ${ExcelStyle.borderDark}` }}>
                <th style={{ width: "35px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>행</th>
                <th style={{ width: "80px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>날짜</th>
                <th style={{ width: "50px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>유형</th>
                <th style={{ width: "90px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>차량번호</th>
                <th style={{ width: "100px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>연락처</th>
                <th style={{ width: "160px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>용무/부서 (상세)</th>
                <th style={{ width: "60px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>진입시간</th>
                <th style={{ width: "60px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>지역</th>
                <th style={{ width: "75px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>상황실</th>
                <th style={{ width: "75px", borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>지하1층</th>
                <th style={{ width: "80px", padding: "5px" }}>작업</th>
              </tr>
            </thead>
            <tbody>
              {monthVehicles.map((v, i) => (
                <tr key={v.id} style={{ 
                  background: getCheckColor(v) || (i % 2 === 1 ? ExcelStyle.zebraBg : "#ffffff"), 
                  borderBottom: `1px solid ${ExcelStyle.borderLight}` 
                }}>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px", textAlign: "center", background: "#f6f6f6" }}>{i + 1}</td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px", fontWeight: "bold" }}>{v.date}</td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px", textAlign: "center" }}><Badge color={v.type === "internal" ? "blue" : "purple"}>{v.type === "internal" ? "내부" : "외부"}</Badge></td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px", fontWeight: "bold" }}>{v.plate}</td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>{v.phone || "-"}</td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px" }}>{v.type === "external" ? `${v.purpose || ""} (${v.company || ""})` : `${v.department || ""} (${v.meeting || ""})`}</td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px", textAlign: "center" }}>{v.time || "-"}</td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px", textAlign: "center" }}>{v.region || "-"}</td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px", textAlign: "center" }}>
                    <button onClick={() => handleCheck(v.id, "check1")} style={{ background: v.check1 ? "#ffeb9c" : "#f2f2f2", border: "1px solid #d3d3d3", borderRadius: "1px", padding: "1px 5px", fontSize: "10px", cursor: "pointer" }}>{v.check1 ? "완료" : "미확인"}</button>
                  </td>
                  <td style={{ borderRight: `1px solid ${ExcelStyle.borderLight}`, padding: "5px", textAlign: "center" }}>
                    {v.type === "internal" ? (
                      <button onClick={() => handleCheck(v.id, "check2")} style={{ background: v.check2 ? "#c6efce" : "#f2f2f2", border: "1px solid #d3d3d3", borderRadius: "1px", padding: "1px 5px", fontSize: "10px", cursor: "pointer" }}>{v.check2 ? "완료" : "미확인"}</button>
                    ) : "-"}
                  </td>
                  <td style={{ padding: "5px", textAlign: "center" }}>
                    <div style={{ display: "flex", gap: "2px", justifyContent: "center" }}>
                      <button onClick={() => onEdit(v)} style={{ background: "#ffffff", border: "1px solid #ccc", padding: "1px 4px", cursor: "pointer", fontSize: "10px" }}>수정</button>
                      <button onClick={() => onDelete(v.id)} style={{ background: "#ffffff", border: "1px solid #ffc7ce", padding: "1px 4px", cursor: "pointer", fontSize: "10px", color: "red" }}>삭제</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ITEM LEDGER PAGE (EXCEL STYLE GRID)
// ─────────────────────────────────────────────
function ItemLedgerPage({ items, setItems, history, setHistory, vehicles, directLinkVehicle, clearDirectLink }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [actionModal, setActionModal] = useState(null); // { type: 'rent'|'return'|'stock_in'|'edit', item, historyEntry }
  const [form, setForm] = useState({});

  const rentedByItem = useMemo(() => {
    const map = {};
    history.forEach(h => {
      if (h.action === "rent" && h.status === "renting") {
        map[h.itemId] = (map[h.itemId] || 0) + h.qty;
      }
    });
    return map;
  }, [history]);

  // 외부 연동 데이터가 전달되었을 때 안전하게 처리하도록 useEffect 사용
  useEffect(() => {
    if (directLinkVehicle) {
      const firstItem = items[0];
      if (firstItem) {
        setActionModal({ type: "rent", item: firstItem });
        setForm({
          qty: 1, 
          borrower: directLinkVehicle.type === "external" ? directLinkVehicle.company : "성도",
          phone: directLinkVehicle.phone || "", 
          vehicleId: directLinkVehicle.id, 
          returnDate: "", 
          note: `차량연동 대여 (${directLinkVehicle.plate})`
        });
        setSelectedItem(firstItem);
      }
      clearDirectLink();
    }
  }, [directLinkVehicle, items, clearDirectLink]);

  const openAction = (type, item, entry = null) => {
    setActionModal({ type, item, entry });
    if (type === "rent") setForm({ qty: 1, borrower: "", phone: "", vehicleId: "", returnDate: "", note: "" });
    if (type === "stock_in") setForm({ qty: 1, note: "" });
    if (type === "edit" && entry) setForm({ ...entry });
  };

  const saveAction = () => {
    const { type, item, entry } = actionModal;
    if (type === "rent") {
      const qty = parseInt(form.qty) || 0;
      const available = item.totalQty - (rentedByItem[item.id] || 0);
      if (qty <= 0 || qty > available) {
        alert(`대여 불가능합니다. (현재 가능 수량: ${available})`);
        return;
      }
      const newH = { 
        id: Date.now(), 
        itemId: item.id, 
        action: "rent", 
        qty, 
        borrower: form.borrower, 
        phone: form.phone, 
        vehicleId: form.vehicleId ? parseInt(form.vehicleId) : null, 
        date: new Date().toISOString().split("T")[0], 
        time: new Date().toTimeString().slice(0, 5), 
        returnDate: form.returnDate, 
        status: "renting", 
        note: form.note 
      };
      setHistory(h => [...h, newH]);
    } else if (type === "stock_in") {
      const qty = parseInt(form.qty) || 0;
      if (qty <= 0) {
        alert("수량을 올바르게 입력해주세요.");
        return;
      }
      const newH = { 
        id: Date.now(), 
        itemId: item.id, 
        action: "stock_in", 
        qty, 
        borrower: "", 
        phone: "", 
        vehicleId: null, 
        date: new Date().toISOString().split("T")[0], 
        time: new Date().toTimeString().slice(0, 5), 
        returnDate: "", 
        status: "completed", 
        note: form.note 
      };
      setHistory(h => [...h, newH]);
      setItems(items => items.map(it => it.id === item.id ? { ...it, totalQty: it.totalQty + qty } : it));
    } else if (type === "edit" && entry) {
      setHistory(h => h.map(he => he.id === entry.id ? { ...he, ...form, qty: parseInt(form.qty) || he.qty } : he));
    } else if (type === "return" && entry) {
      setHistory(h => h.map(he => he.id === entry.id ? { ...he, status: form.status || "returned" } : he));
    }
    setActionModal(null);
  };

  const itemHistory = selectedItem ? history.filter(h => h.itemId === selectedItem.id).sort((a, b) => b.id - a.id) : [];

  const statusLabel = s => ({ renting: "대여중", returned: "반납완료", lost: "분실", completed: "완료" }[s] || s);
  const statusColor = s => ({ renting: "yellow", returned: "green", lost: "red", completed: "gray" }[s] || "gray");
  const actionLabel = a => ({ rent: "대여", stock_in: "입고", return: "반납" }[a] || a);

  return (
    <div style={{ display: "grid", gridTemplateColumns: selectedItem ? "340px 1fr" : "1fr", gap: "16px", minHeight: "60vh" }}>
      {/* Item grid */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
          <span style={{ fontWeight: "bold", fontSize: "12px", color: ExcelStyle.textMain }}>물품 데이터 목록 (자산 리스트)</span>
          <Btn small variant="primary" onClick={() => {
            const name = prompt("추가할 신규 물품명을 입력하세요:");
            if (!name) return;
            const cat = confirm("기자재(정기자산)입니까? (취소 시 소모품 분류)") ? "equipment" : "consumable";
            const qty = parseInt(prompt("최초 재고 수량:")) || 0;
            const unit = prompt("관리 수량 단위 (예: 개, 박스, 세트):") || "개";
            setItems(it => [...it, { id: Date.now(), name, category: cat, totalQty: qty, unit }]);
          }}><Icons.Plus />신규 물품 행 추가</Btn>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {items.map(item => {
            const rented = rentedByItem[item.id] || 0;
            const available = item.totalQty - rented;
            const isSelected = selectedItem?.id === item.id;
            return (
              <div 
                key={item.id} 
                onClick={() => setSelectedItem(isSelected ? null : item)} 
                style={{ 
                  background: isSelected ? "#f3f9f5" : "#ffffff", 
                  border: `1px solid ${isSelected ? ExcelStyle.headerBg : ExcelStyle.borderLight}`, 
                  borderRadius: "2px", 
                  padding: "10px", 
                  cursor: "pointer", 
                  transition: "all 0.1s" 
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontWeight: "bold", fontSize: "13px", color: ExcelStyle.textMain }}>{item.name}</span>
                    <Badge color={item.category === "equipment" ? "blue" : "orange"}>{item.category === "equipment" ? "기자재" : "소모품"}</Badge>
                  </div>
                  <div style={{ display: "flex", gap: "2px" }}>
                    <Btn small onClick={e => { e.stopPropagation(); openAction("rent", item); }}>대여</Btn>
                    {item.category === "consumable" && (
                      <Btn small onClick={e => { e.stopPropagation(); openAction("stock_in", item); }}>입고</Btn>
                    )}
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "2px", fontSize: "11px" }}>
                  <div style={{ textAlign: "center", background: "#f2f2f2", border: "1px solid #d9d9d9", padding: "3px 0" }}>
                    <div style={{ color: "#666", fontSize: "10px" }}>장부수량</div>
                    <div style={{ fontWeight: "bold" }}>{item.totalQty} {item.unit}</div>
                  </div>
                  <div style={{ textAlign: "center", background: "#fff2cc", border: "1px solid #ffd966", padding: "3px 0" }}>
                    <div style={{ color: "#7f6000", fontSize: "10px" }}>대출중</div>
                    <div style={{ fontWeight: "bold", color: "#7f6000" }}>{rented} {item.unit}</div>
                  </div>
                  <div style={{ textAlign: "center", background: available > 0 ? "#e2f0d9" : "#fce4d6", border: `1px solid ${available > 0 ? "#c5e0b4" : "#f8cbad"}`, padding: "3px 0" }}>
                    <div style={{ color: available > 0 ? "#385723" : "#c65911", fontSize: "10px" }}>실재고</div>
                    <div style={{ fontWeight: "bold", color: available > 0 ? "#385723" : "#c65911" }}>{available} {item.unit}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* History panel */}
      {selectedItem && (
        <div style={{ background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, padding: "12px", borderRadius: "2px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px", borderBottom: `1px solid ${ExcelStyle.borderLight}`, paddingBottom: "6px" }}>
            <span style={{ fontWeight: "bold", fontSize: "12px", color: ExcelStyle.headerBg }}>🔍 [{selectedItem.name}] 변동 및 대출 이력 내역서</span>
            <button onClick={() => setSelectedItem(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#666", fontSize: "16px" }}>×</button>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
              <thead>
                <tr style={{ background: "#f5f5f5", borderBottom: `1px solid ${ExcelStyle.borderDark}` }}>
                  <th style={{ padding: "5px", textAlign: "left", color: "#444", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>구분</th>
                  <th style={{ padding: "5px", textAlign: "right", color: "#444", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>수량</th>
                  <th style={{ padding: "5px", textAlign: "left", color: "#444", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>인적사항/연동차량</th>
                  <th style={{ padding: "5px", textAlign: "left", color: "#444", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>트랜잭션 일자</th>
                  <th style={{ padding: "5px", textAlign: "left", color: "#444", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>반납기한</th>
                  <th style={{ padding: "5px", textAlign: "center", color: "#444", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>상태</th>
                  <th style={{ padding: "5px", textAlign: "left", color: "#444", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>비고메모</th>
                  <th style={{ padding: "5px", textAlign: "center", color: "#444" }}>작업</th>
                </tr>
              </thead>
              <tbody>
                {itemHistory.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: "20px", textAlign: "center", color: "#999" }}>데이터 이력이 존재하지 않습니다.</td></tr>
                ) : (
                  itemHistory.map(h => {
                    const vehicle = h.vehicleId ? vehicles.find(v => v.id === h.vehicleId) : null;
                    return (
                      <tr key={h.id} style={{ borderBottom: `1px solid ${ExcelStyle.borderLight}` }}>
                        <td style={{ padding: "5px", borderRight: `1px solid ${ExcelStyle.borderLight}` }}><Badge color={h.action === "stock_in" ? "green" : "blue"}>{actionLabel(h.action)}</Badge></td>
                        <td style={{ padding: "5px", textAlign: "right", fontWeight: "bold", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>{h.qty} {selectedItem.unit}</td>
                        <td style={{ padding: "5px", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>
                          <span style={{ fontWeight: "bold" }}>{h.borrower || "-"}</span>
                          {vehicle && <div style={{ fontSize: "10px", color: ExcelStyle.headerBg, background: "#f2f9f5", padding: "1px 3px", display: "inline-block", borderRadius: "1px", marginLeft: "4px" }}>🚗 {vehicle.plate}</div>}
                        </td>
                        <td style={{ padding: "5px", color: "#666", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>{formatDate(h.date)} {h.time}</td>
                        <td style={{ padding: "5px", color: "#666", borderRight: `1px solid ${ExcelStyle.borderLight}` }}>{h.returnDate ? formatDate(h.returnDate) : "-"}</td>
                        <td style={{ padding: "5px", textAlign: "center", borderRight: `1px solid ${ExcelStyle.borderLight}` }}><Badge color={statusColor(h.status)}>{statusLabel(h.status)}</Badge></td>
                        <td style={{ padding: "5px", color: "#555", maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", borderRight: `1px solid ${ExcelStyle.borderLight}` }} title={h.note}>{h.note || "-"}</td>
                        <td style={{ padding: "5px" }}>
                          <div style={{ display: "flex", gap: "2px", justifyContent: "center" }}>
                            <button onClick={() => openAction("edit", selectedItem, h)} style={{ background: "#fff", border: "1px solid #ccc", padding: "1px 3px", borderRadius: "1px", cursor: "pointer", fontSize: "10px" }}>수정</button>
                            {h.action === "rent" && h.status === "renting" && (
                              <button onClick={() => openAction("return", selectedItem, h)} style={{ background: "#e2f0d9", border: "1px solid #385723", color: "#385723", padding: "1px 4px", borderRadius: "1px", cursor: "pointer", fontSize: "10px", fontWeight: "bold" }}>반납</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {actionModal && (
        <Modal title={actionModal.type === "rent" ? `📜 ${actionModal.item.name} 신규 대여 명세서 작성` : actionModal.type === "stock_in" ? `📥 ${actionModal.item.name} 추가 입고 등록` : actionModal.type === "return" ? "🔄 반납 승인 절차" : "📝 이력 레코드 셀 수정"} onClose={() => setActionModal(null)}>
          {(actionModal.type === "rent" || actionModal.type === "edit") && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
              <Field label="신청 수량" required>
                <input type="number" min={1} style={inputStyle} value={form.qty || ""} onChange={e => setForm(f => ({ ...f, qty: e.target.value }))} />
              </Field>
              <Field label="사용 대여자" required>
                <input style={inputStyle} value={form.borrower || ""} onChange={e => setForm(f => ({ ...f, borrower: e.target.value }))} placeholder="인적사항(성명)" />
              </Field>
              <Field label="비상연락처">
                <input style={inputStyle} value={form.phone || ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="010-0000-0000" />
              </Field>
              <Field label="반납 예정 기한">
                <input type="date" style={inputStyle} value={form.returnDate || ""} onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))} />
              </Field>
              <Field label="차량 입차 정보 연동">
                <select style={inputStyle} value={form.vehicleId || ""} onChange={e => setForm(f => ({ ...f, vehicleId: e.target.value }))}>
                  <option value="">연동 안 함 (도보 방문)</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>🚗 {v.plate} [{v.date}]</option>
                  ))}
                </select>
              </Field>
              {actionModal.type === "edit" && (
                <Field label="레코드 트랜잭션 상태">
                  <select style={inputStyle} value={form.status || "renting"} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    <option value="renting">대여중 (Renting)</option>
                    <option value="returned">반납완료 (Returned)</option>
                    <option value="lost">분실처리 (Lost)</option>
                  </select>
                </Field>
              )}
              <div style={{ gridColumn: "span 2" }}>
                <Field label="특이사항 및 메모">
                  <input style={inputStyle} value={form.note || ""} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="물품 상태 기재 등" />
                </Field>
              </div>
            </div>
          )}
          {actionModal.type === "stock_in" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
              <Field label="입고 증가 수량" required>
                <input type="number" min={1} style={inputStyle} value={form.qty || ""} onChange={e => setForm(f => ({ ...f, qty: e.target.value }))} />
              </Field>
              <Field label="비고 사유">
                <input style={inputStyle} value={form.note || ""} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="예: 추가 기증, 마트 신규 매입" />
              </Field>
            </div>
          )}
          {actionModal.type === "return" && (
            <Field label="정산 처리 선택">
              <select style={inputStyle} value={form.status || "returned"} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="returned">반납완료 수령 완료</option>
                <option value="lost">물품실실/망실 처리</option>
              </select>
            </Field>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px", marginTop: "16px", borderTop: `1px solid ${ExcelStyle.borderLight}`, paddingTop: "12px" }}>
            <Btn onClick={() => setActionModal(null)}>취소</Btn>
            <Btn variant="primary" onClick={saveAction}>저장하기</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// REGION ORDER MANAGER MODAL
// ─────────────────────────────────────────────
function RegionOrderModal({ order, setOrder, onClose }) {
  const [list, setList] = useState([...order]);
  const move = (i, dir) => {
    const arr = [...list];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    setList(arr);
  };
  return (
    <Modal title="지역 정렬 기본 순서 설정 (우선순위)" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "14px" }}>
        {list.map((r, i) => (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: "8px", background: "#f9f9f9", border: `1px solid ${ExcelStyle.borderLight}`, borderRadius: "2px", padding: "6px 12px" }}>
            <span style={{ width: "30px", fontSize: "11px", color: "#888" }}>{i + 1}순위</span>
            <span style={{ flex: 1, fontSize: "12px", fontWeight: "bold" }}>{r}</span>
            <button onClick={() => move(i, -1)} disabled={i === 0} style={{ background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px", padding: "2px 6px", cursor: "pointer", fontSize: "11px" }}>↑</button>
            <button onClick={() => move(i, 1)} disabled={i === list.length - 1} style={{ background: "#ffffff", border: `1px solid ${ExcelStyle.borderDark}`, borderRadius: "2px", padding: "2px 6px", cursor: "pointer", fontSize: "11px" }}>↓</button>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
        <Btn onClick={onClose}>취소</Btn>
        <Btn variant="primary" onClick={() => { setOrder(list); onClose(); }}>순서 변경 저장</Btn>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// MAIN APP COMPONENT
// ─────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("calendar"); // calendar | day | monthSheet | items
  const [calYear, setCalYear] = useState(y);
  const [calMonth, setCalMonth] = useState(m);
  const [selectedDate, setSelectedDate] = useState(null);
  const [vehicles, setVehicles] = useState(initVehicles);
  const [items, setItems] = useState(initItems);
  const [itemHistory, setItemHistory] = useState(initItemHistory);
  const [regionOrder, setRegionOrder] = useState(REGIONS_ORDER);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [showRegionOrder, setShowRegionOrder] = useState(false);
  const [linkItemVehicle, setLinkItemVehicle] = useState(null);
  
  // 물품 연동 시 임시 저장할 다이렉트 연동 차량
  const [directLinkVehicle, setDirectLinkVehicle] = useState(null);

  const handleDateClick = (dateStr) => {
    setSelectedDate(dateStr);
    setPage("day");
  };

  const handleCheck = useCallback((id, field) => {
    setVehicles(vs => vs.map(v => v.id === id ? { ...v, [field]: !v[field] } : v));
  }, []);

  const handleSaveVehicle = (vehicle) => {
    if (editingVehicle) {
      setVehicles(vs => vs.map(v => v.id === vehicle.id ? { 
        ...vehicle, 
        check1: vehicle.check1, 
        check2: vehicle.check2, 
        itemLinked: vehicle.itemLinked 
      } : v));
    } else {
      setVehicles(vs => [...vs, vehicle]);
    }
    setEditingVehicle(null);
  };

  const handleDelete = (id) => {
    if (!confirm("해당 행 데이터를 영구히 삭제하시겠습니까?")) return;
    setVehicles(vs => vs.filter(v => v.id !== id));
  };

  const totalThisMonth = vehicles.filter(v => v.date.startsWith(`${calYear}-${String(calMonth + 1).padStart(2, "0")}`)).length;
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
  const todayCount = vehicles.filter(v => v.date === todayStr).length;

  return (
    <div style={{ fontFamily: ExcelStyle.fontFamily, background: "#f5f5f5", minHeight: "100vh" }}>
      {/* TOP GNB BAR */}
      {page !== "day" && page !== "monthSheet" && (
        <div style={{ 
          background: "#ffffff", 
          borderBottom: `2px solid ${ExcelStyle.headerBg}`, 
          padding: "0 16px", 
          display: "flex", 
          alignItems: "center", 
          height: "48px", 
          position: "sticky", 
          top: 0, 
          zIndex: 20 
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginRight: "32px" }}>
            <div style={{ background: ExcelStyle.headerBg, color: "#fff", padding: "4px 8px", borderRadius: "2px", fontWeight: "bold", fontSize: "11px" }}>EXCEL</div>
            <span style={{ fontWeight: "bold", fontSize: "14px", color: ExcelStyle.headerBg, letterSpacing: "-0.5px" }}>교회 차량운영 / 물품통합 대장</span>
          </div>
          <div style={{ display: "flex", height: "100%" }}>
            {[["calendar", "📅 차량 예약 달력 보기"], ["items", "📦 물품 관리 및 대출 대장"]].map(([k, label]) => (
              <button 
                key={k} 
                onClick={() => setPage(k)} 
                style={{ 
                  padding: "0 16px", 
                  height: "100%", 
                  background: page === k ? "#f3f9f5" : "none", 
                  border: "none", 
                  borderBottom: page === k ? `3px solid ${ExcelStyle.headerBg}` : "3px solid transparent", 
                  color: page === k ? ExcelStyle.headerBg : "#555", 
                  fontWeight: page === k ? "bold" : "normal", 
                  fontSize: "12px", 
                  cursor: "pointer", 
                  transition: "all 0.1s" 
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div style={{ flex: 1 }} />
          {page === "calendar" && (
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "11px", color: "#666" }}>월간 입차: <b>{totalThisMonth}</b>건</span>
              <span style={{ fontSize: "11px", color: "#666" }}>금일 입차: <b style={{ color: "red" }}>{todayCount}</b>건</span>
              <div style={{ width: "1px", height: "16px", background: ExcelStyle.borderDark, margin: "0 4px" }} />
              <Btn small onClick={() => setShowRegionOrder(true)}><Icons.Settings />소속 정렬 기준</Btn>
              <Btn small variant="primary" onClick={() => { setEditingVehicle(null); setShowVehicleForm(true); }}><Icons.Plus />신규 행 등록 (Ins)</Btn>
            </div>
          )}
        </div>
      )}

      {/* CALENDAR PAGE */}
      {page === "calendar" && (
        <div style={{ padding: "16px", maxWidth: "1200px", margin: "0 auto" }}>
          {/* Quick Dashboard */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px", marginBottom: "16px" }}>
            {[
              { label: "월간 종합 예약", value: `${totalThisMonth} 대`, icon: <Icons.Car />, color: "#107c41" },
              { label: "금일 실시간 진입", value: `${todayCount} 대`, icon: <Icons.Calendar />, color: "#c00000" },
              { label: "내부 성도 차량", value: `${vehicles.filter(v => v.type === "internal" && v.date.startsWith(`${calYear}-${String(calMonth+1).padStart(2,"0")}`)).length} 대`, icon: <Icons.Package />, color: "#1f4e78" },
              { label: "외부 방문 차량", value: `${vehicles.filter(v => v.type === "external" && v.date.startsWith(`${calYear}-${String(calMonth+1).padStart(2,"0")}`)).length} 대`, icon: <Icons.Sheet />, color: "#601f78" },
            ].map(s => (
              <div key={s.label} style={{ 
                background: "#ffffff", 
                border: `1px solid ${ExcelStyle.borderLight}`, 
                borderRadius: "3px", 
                padding: "10px 14px", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "space-between",
                boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
              }}>
                <div>
                  <div style={{ fontSize: "10px", color: "#777", marginBottom: "2px" }}>{s.label}</div>
                  <div style={{ fontSize: "18px", fontWeight: "bold", color: s.color, lineHeight: "1.1" }}>{s.value}</div>
                </div>
                <div style={{ color: s.color, opacity: 0.8 }}>
                  {s.icon}
                </div>
              </div>
            ))}
          </div>
          <CalendarView 
            year={calYear} 
            month={calMonth} 
            vehicles={vehicles}
            onDateClick={handleDateClick}
            onPrev={() => { if (calMonth === 0) { setCalYear(y => y-1); setCalMonth(11); } else setCalMonth(m => m-1); }}
            onNext={() => { if (calMonth === 11) { setCalYear(y => y+1); setCalMonth(0); } else setCalMonth(m => m+1); }}
            onViewAllSheet={() => setPage("monthSheet")}
          />
        </div>
      )}

      {/* DAY DETAIL SHEET PAGE */}
      {page === "day" && selectedDate && (
        <DayDetailPage
          dateStr={selectedDate}
          vehicles={vehicles}
          setVehicles={setVehicles}
          onBack={() => setPage("calendar")}
          onCheck={handleCheck}
          onEdit={v => { setEditingVehicle(v); setShowVehicleForm(true); }}
          onDelete={handleDelete}
          onAdd={() => { setEditingVehicle(null); setShowVehicleForm(true); }}
          onLinkItem={v => setLinkItemVehicle(v)}
        />
      )}

      {/* MONTH ALL INTEGRATED SHEET PAGE */}
      {page === "monthSheet" && (
        <MonthAllSheetPage
          year={calYear}
          month={calMonth}
          vehicles={vehicles}
          setVehicles={setVehicles}
          onBack={() => setPage("calendar")}
          onEdit={v => { setEditingVehicle(v); setShowVehicleForm(true); }}
          onDelete={handleDelete}
        />
      )}

      {/* ITEMS MANAGEMENT PAGE */}
      {page === "items" && (
        <div style={{ padding: "16px", maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ marginBottom: "12px", background: "#fcfcfc", border: `1px solid ${ExcelStyle.borderLight}`, padding: "10px", borderRadius: "2px" }}>
            <span style={{ fontWeight: "bold", fontSize: "13px", color: ExcelStyle.headerBg, display: "block", marginBottom: "4px" }}>📋 물품 관리 대출 정산 가이드</span>
            <span style={{ fontSize: "11px", color: "#666" }}>
              보유 중인 자산이나 비품의 실시간 재고를 증감하고, 행사 및 회의 대출 현황을 기입합니다. 좌측 물품 행을 클릭하시면 우측에 상세 장부가 출력됩니다.
            </span>
          </div>
          <ItemLedgerPage 
            items={items} 
            setItems={setItems} 
            history={itemHistory} 
            setHistory={setItemHistory} 
            vehicles={vehicles} 
            directLinkVehicle={directLinkVehicle}
            clearDirectLink={() => setDirectLinkVehicle(null)}
          />
        </div>
      )}

      {/* POPUP MODALS */}
      {showVehicleForm && (
        <VehicleFormModal
          initial={editingVehicle}
          preDate={selectedDate}
          onClose={() => { setShowVehicleForm(false); setEditingVehicle(null); }}
          onSave={handleSaveVehicle}
        />
      )}

      {showRegionOrder && (
        <RegionOrderModal order={regionOrder} setOrder={setRegionOrder} onClose={() => setShowRegionOrder(false)} />
      )}

      {linkItemVehicle && (
        <Modal title="🔗 차량 - 비품 대여 연동" onClose={() => setLinkItemVehicle(null)}>
          <div style={{ fontSize: "12px", color: "#555", marginBottom: "16px", lineHeight: "1.5" }}>
            <p>선택하신 차량 <strong style={{color: ExcelStyle.headerBg}}>{linkItemVehicle.plate} ({linkItemVehicle.type === "external" ? linkItemVehicle.company : linkItemVehicle.department})</strong> 정보가 템플릿에 자동 주입되었습니다.</p>
            <p>비품 대장으로 즉시 이동하여 대여 신청 폼을 인쇄/기록하시겠습니까?</p>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
            <Btn onClick={() => setLinkItemVehicle(null)}>취소</Btn>
            <Btn variant="primary" onClick={() => { 
              setDirectLinkVehicle(linkItemVehicle);
              setPage("items"); 
              setLinkItemVehicle(null); 
            }}>연동하고 비품대장으로 이동</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}