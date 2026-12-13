import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Path } from "react-native-svg";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

/* ───────────────────────── الثوابت ───────────────────────── */

const PROFILE_IMAGE = require("./assets/images/ahmed-profile.png");
const STORAGE_KEY = "tweetcard-studio:settings:v2";
const BASE_W = 600; // عرض التصميم الداخلي للبطاقة — كل المقاسات بالنسبة له

const THEMES = {
  light: { bg: "#FFFFFF", text: "#0F1419", sub: "#536471", line: "#EFF3F4" },
  dim: { bg: "#15202B", text: "#F7F9F9", sub: "#8B98A5", line: "#38444D" },
  dark: { bg: "#000000", text: "#E7E9EA", sub: "#71767B", line: "#2F3336" },
} as const;

const BADGE_COLORS = { blue: "#1D9BF0", gold: "#E2B719", gray: "#829AAB" } as const;

const ACCENTS = ["#1D9BF0", "#7856FF", "#F91880", "#FF7A00", "#00BA7C", "#FFD400"];
const HL_COLORS = ["#BFE0FF", "#FFE58F", "#FFC9DE", "#C7F0D8", "#E0D4FF"];

const VIA_LABELS = {
  none: "",
  iphone: "Twitter for iPhone",
  android: "Twitter for Android",
  web: "Twitter Web App",
  custom: "",
} as const;

const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

// مسارات الأيقونات (viewBox 24×24)
const ICON = {
  reply:
    "M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01z",
  repost:
    "M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z",
  like:
    "M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z",
  bookmark:
    "M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z",
  share:
    "M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z",
  seal:
    "M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z",
  x: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  more: "M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm7 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
};

/* ───────────────────────── الأنواع والإعدادات ───────────────────────── */

type ThemeKey = keyof typeof THEMES;
type BadgeKey = "none" | "blue" | "gold" | "gray";
type DirKey = "auto" | "rtl" | "ltr";
type LangKey = "auto" | "ar" | "en";
type ViaKey = keyof typeof VIA_LABELS;

interface Settings {
  // المحتوى
  text: string;
  highlight: string;
  highlightOn: boolean;
  hlColor: string;
  // الهوية
  name: string;
  handle: string;
  badge: BadgeKey;
  showBio: boolean;
  bio: string;
  avatarUri: string | null;
  headerIcon: "x" | "more" | "none";
  // تفاصيل التويتة
  dateMode: "auto" | "custom" | "hidden";
  customDate: string;
  via: ViaKey;
  customVia: string;
  showViews: boolean;
  views: string;
  showStats: boolean;
  reposts: string;
  quotes: string;
  likes: string;
  bookmarks: string;
  showActions: boolean;
  // المظهر
  theme: ThemeKey;
  accent: string;
  textSize: number;
  uiScale: number; // نسبة مئوية
  textBold: boolean;
  autoLink: boolean;
  dir: DirKey;
  lang: LangKey;
  padding: number;
  radius: number;
  border: boolean;
  shadow: boolean;
  // المقاس
  sizeMode: "auto" | "custom";
  width: string;
  height: string;
  vAlign: "top" | "center";
}

const DEFAULTS: Settings = {
  text: "هتفضل تحكي لولادي أيام ما كنت\nباخد الكرسين اللي قدام\nفي المواصلات.",
  highlight: "المواصلات",
  highlightOn: false,
  hlColor: HL_COLORS[0],
  name: "Ahmed Bareen",
  handle: "ahmedbareen",
  badge: "blue",
  showBio: false,
  bio: "CONTENT CREATOR",
  avatarUri: null,
  headerIcon: "x",
  dateMode: "auto",
  customDate: "",
  via: "none",
  customVia: "",
  showViews: true,
  views: "12400",
  showStats: true,
  reposts: "132",
  quotes: "18",
  likes: "2450",
  bookmarks: "310",
  showActions: true,
  theme: "light",
  accent: ACCENTS[0],
  textSize: 34,
  uiScale: 100,
  textBold: false,
  autoLink: true,
  dir: "auto",
  lang: "auto",
  padding: 36,
  radius: 0,
  border: false,
  shadow: true,
  sizeMode: "auto",
  width: "1080",
  height: "1350",
  vAlign: "center",
};

/* ───────────────────────── دوال مساعدة ───────────────────────── */

const LINK_RE = /(#[\w\u0600-\u06FF]+|@\w+|https?:\/\/[^\s]+)/;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function detectRtl(value: string) {
  const first = value.match(/[A-Za-z\u0600-\u06FF]/);
  return first ? /[\u0600-\u06FF]/.test(first[0]) : false;
}

function toAr(value: string) {
  return value
    .replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)])
    .replace(/\./g, "٫")
    .replace(/,/g, "٬");
}

function dec(v: number) {
  return v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10);
}

function fullCount(n: number) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function shortCount(n: number, ar: boolean) {
  let out: string;
  if (n >= 1_000_000) out = dec(n / 1_000_000) + (ar ? " مليون" : "M");
  else if (n >= 1000) out = dec(n / 1000) + (ar ? " ألف" : "K");
  else out = String(n);
  return ar ? toAr(out) : out;
}

function timeString(d: Date, ar: boolean) {
  const h = d.getHours();
  const h12 = h % 12 || 12;
  const mm = String(d.getMinutes()).padStart(2, "0");
  const suffix = ar ? (h >= 12 ? "م" : "ص") : h >= 12 ? "PM" : "AM";
  const out = `${h12}:${mm} ${suffix}`;
  return ar ? toAr(out) : out;
}

function dateString(d: Date, ar: boolean) {
  const day = d.getDate();
  const year = d.getFullYear();
  if (ar) return toAr(`${day}`) + ` ${MONTHS_AR[d.getMonth()]} ` + toAr(`${year}`);
  return `${MONTHS_EN[d.getMonth()]} ${day}, ${year}`;
}

function buildMeta(s: Settings, ar: boolean, stamp: Date) {
  const parts: string[] = [];
  if (s.dateMode === "auto") parts.push(timeString(stamp, ar), dateString(stamp, ar));
  else if (s.dateMode === "custom" && s.customDate.trim()) parts.push(s.customDate.trim());
  const via = s.via === "custom" ? s.customVia.trim() : VIA_LABELS[s.via];
  if (via) parts.push(via);
  const views = Number(s.views) || 0;
  if (s.showViews && views > 0) {
    parts.push(ar ? `${shortCount(views, true)} من المشاهدات` : `${shortCount(views, false)} Views`);
  }
  return parts.join(" · ");
}

function renderRich(s: Settings, accent: string) {
  const out: ReactNode[] = [];
  const hl = s.highlightOn ? s.highlight.trim() : "";
  const chunks = hl ? s.text.split(new RegExp(`(${escapeRegExp(hl)})`, "gi")) : [s.text];
  chunks.forEach((chunk, i) => {
    if (hl && i % 2 === 1) {
      out.push(
        <Text key={`h${i}`} style={{ backgroundColor: s.hlColor, color: "#111318" }}>
          {chunk}
        </Text>,
      );
      return;
    }
    if (!s.autoLink) {
      out.push(<Text key={`t${i}`}>{chunk}</Text>);
      return;
    }
    chunk.split(LINK_RE).forEach((part, j) => {
      if (!part) return;
      out.push(
        j % 2 === 1 ? (
          <Text key={`l${i}-${j}`} style={{ color: accent }}>
            {part}
          </Text>
        ) : (
          <Text key={`t${i}-${j}`}>{part}</Text>
        ),
      );
    });
  });
  return out;
}

/* ───────────────────────── البطاقة (شكل التويتة) ───────────────────────── */

interface CardProps {
  s: Settings;
  isRTL: boolean;
  ar: boolean;
  stamp: Date;
  avatar: any;
  attached: { uri: string; ratio: number } | null;
  fixedHeight?: number;
  cardRef: any;
  onLayoutH: (h: number) => void;
  onAvatarError: () => void;
}

function Icon({ path, size, color }: { path: string; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={path} fill={color} fillRule="evenodd" />
    </Svg>
  );
}

function TweetCard({ s, isRTL, ar, stamp, avatar, attached, fixedHeight, cardRef, onLayoutH, onAvatarError }: CardProps) {
  const th = THEMES[s.theme];
  const u = s.uiScale / 100;
  const row: "row" | "row-reverse" = isRTL ? "row-reverse" : "row";
  const align: "flex-end" | "flex-start" = isRTL ? "flex-end" : "flex-start";
  const textAlign: "right" | "left" = isRTL ? "right" : "left";
  const num = (v: string) => (ar ? toAr(v) : v);

  const meta = buildMeta(s, ar, stamp);
  const handle = s.handle.trim().replace(/^@+/, "");

  const stats = [
    { n: Number(s.reposts) || 0, label: ar ? "إعادة نشر" : "Reposts" },
    { n: Number(s.quotes) || 0, label: ar ? "اقتباس" : "Quotes" },
    { n: Number(s.likes) || 0, label: ar ? "إعجاب" : "Likes" },
    { n: Number(s.bookmarks) || 0, label: ar ? "إشارة مرجعية" : "Bookmarks" },
  ].filter((item) => item.n > 0);

  const actions = [ICON.reply, ICON.repost, ICON.like, ICON.bookmark, ICON.share];
  const avatarSize = 56 * u;

  return (
    <View
      ref={cardRef}
      collapsable={false}
      onLayout={(e) => onLayoutH(e.nativeEvent.layout.height)}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: BASE_W,
        height: fixedHeight,
        padding: s.padding,
        backgroundColor: th.bg,
        borderRadius: s.radius,
        borderWidth: s.border ? 1 : 0,
        borderColor: th.line,
        justifyContent: s.vAlign === "center" && fixedHeight ? "center" : "flex-start",
        overflow: "hidden",
      }}
    >
      {/* الرأس */}
      <View style={{ flexDirection: row, alignItems: "center" }}>
        <Image
          source={avatar}
          onError={onAvatarError}
          style={{ width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2, backgroundColor: th.line }}
        />
        <View style={{ flex: 1, marginHorizontal: 12 * u, alignItems: align }}>
          <View style={{ flexDirection: row, alignItems: "center" }}>
            <Text numberOfLines={1} style={{ color: th.text, fontSize: 21 * u, fontWeight: "800", textAlign }}>
              {s.name || " "}
            </Text>
            {s.badge !== "none" && (
              <View style={{ marginHorizontal: 4 * u }}>
                <Icon path={ICON.seal} size={22 * u} color={BADGE_COLORS[s.badge]} />
              </View>
            )}
          </View>
          <Text numberOfLines={1} style={{ color: th.sub, fontSize: 18 * u, textAlign, writingDirection: "ltr" }}>
            {handle ? `@${handle}` : " "}
          </Text>
          {s.showBio && !!s.bio.trim() && (
            <Text numberOfLines={1} style={{ color: th.sub, fontSize: 15 * u, textAlign, marginTop: 2 * u }}>
              {s.bio}
            </Text>
          )}
        </View>
        {s.headerIcon !== "none" && (
          <Icon path={s.headerIcon === "x" ? ICON.x : ICON.more} size={(s.headerIcon === "x" ? 30 : 28) * u} color={th.text} />
        )}
      </View>

      {/* النص */}
      <Text
        style={{
          marginTop: 18 * u,
          color: th.text,
          fontSize: s.textSize,
          lineHeight: s.textSize * 1.42,
          fontWeight: s.textBold ? "700" : "400",
          textAlign,
          writingDirection: isRTL ? "rtl" : "ltr",
        }}
      >
        {renderRich(s, s.accent)}
      </Text>

      {/* صورة مرفقة */}
      {attached && (
        <Image
          source={{ uri: attached.uri }}
          style={{
            marginTop: 16 * u,
            width: "100%",
            aspectRatio: attached.ratio,
            borderRadius: 18 * u,
            borderWidth: 1,
            borderColor: th.line,
          }}
          resizeMode="cover"
        />
      )}

      {/* الوقت والمشاهدات */}
      {!!meta && (
        <Text
          style={{
            marginTop: 18 * u,
            color: th.sub,
            fontSize: 17 * u,
            lineHeight: 24 * u,
            textAlign,
            writingDirection: isRTL ? "rtl" : "ltr",
          }}
        >
          {meta}
        </Text>
      )}

      {/* الإحصائيات */}
      {s.showStats && stats.length > 0 && (
        <>
          <View style={{ height: 1, backgroundColor: th.line, marginTop: 16 * u }} />
          <View style={{ flexDirection: row, flexWrap: "wrap", paddingVertical: 14 * u }}>
            {stats.map((item) => (
              <View key={item.label} style={{ flexDirection: row, alignItems: "center", marginEnd: 22 * u }}>
                <Text style={{ color: th.text, fontSize: 17 * u, fontWeight: "800" }}>
                  {num(fullCount(item.n))}
                </Text>
                <Text style={{ color: th.sub, fontSize: 17 * u }}> {item.label}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {/* الأزرار */}
      {s.showActions && (
        <>
          <View style={{ height: 1, backgroundColor: th.line, marginTop: s.showStats && stats.length > 0 ? 0 : 16 * u }} />
          <View
            style={{
              flexDirection: row,
              justifyContent: "space-between",
              paddingVertical: 14 * u,
              paddingHorizontal: 6 * u,
            }}
          >
            {actions.map((path) => (
              <Icon key={path} path={path} size={26 * u} color={th.sub} />
            ))}
          </View>
        </>
      )}
    </View>
  );
}

/* ───────────────────────── عناصر واجهة الإعدادات ───────────────────────── */

function Section({
  title,
  hint,
  open,
  onToggle,
  children,
}: {
  title: string;
  hint: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Pressable onPress={onToggle} style={styles.sectionHeader} accessibilityRole="button">
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionLabel}>{title}</Text>
          <Text style={styles.sectionHint}>{hint}</Text>
        </View>
        <Text style={styles.chevron}>{open ? "⌃" : "⌄"}</Text>
      </Pressable>
      {open && <View style={styles.sectionBody}>{children}</View>}
    </View>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowControl}>{children}</View>
    </View>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Row label={label}>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: "#2D8CFF", false: "#d5d9df" }} />
    </Row>
  );
}

function Segment<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segment}>
      {options.map((o) => (
        <Pressable
          key={o.value}
          onPress={() => onChange(o.value)}
          style={[styles.segmentItem, value === o.value && styles.segmentActive]}
        >
          <Text style={[styles.segmentText, value === o.value && styles.segmentTextActive]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Stepper({
  value,
  min,
  max,
  step,
  onChange,
  suffix = "",
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <View style={styles.stepper}>
      <Pressable onPress={() => onChange(clamp(value + step))} style={styles.stepBtn}>
        <Text style={styles.stepBtnText}>+</Text>
      </Pressable>
      <Text style={styles.stepValue}>
        {value}
        {suffix}
      </Text>
      <Pressable onPress={() => onChange(clamp(value - step))} style={styles.stepBtn}>
        <Text style={styles.stepBtnText}>−</Text>
      </Pressable>
    </View>
  );
}

function Swatches({ colors, value, onChange }: { colors: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <View style={styles.swatches}>
      {colors.map((c) => (
        <Pressable
          key={c}
          onPress={() => onChange(c)}
          style={[styles.swatch, { backgroundColor: c }, value === c && styles.swatchActive]}
        />
      ))}
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  numeric,
  ltr,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  numeric?: boolean;
  ltr?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={(v) => onChange(numeric ? v.replace(/[^0-9]/g, "") : v)}
        placeholder={placeholder}
        placeholderTextColor="#a8adb4"
        keyboardType={numeric ? "number-pad" : "default"}
        autoCapitalize="none"
        textAlign={ltr ? "left" : "right"}
        style={styles.fieldInput}
      />
    </View>
  );
}

/* ───────────────────────── الشاشة الرئيسية ───────────────────────── */

function HomeScreen() {
  const { width } = useWindowDimensions();
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>("identity");
  const [stamp, setStamp] = useState(() => new Date());
  const [attached, setAttached] = useState<{ uri: string; ratio: number } | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [measuredH, setMeasuredH] = useState(400);
  const [notice, setNotice] = useState("المعاينة تتحدث تلقائيًا");
  const cardRef = useRef<any>(null);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => setS((p) => ({ ...p, [key]: value }));
  const toggleSection = (key: string) => setOpenSection((cur) => (cur === key ? null : key));

  // تحميل الإعدادات المحفوظة
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setS({ ...DEFAULTS, ...JSON.parse(raw) });
      } catch {}
      setLoaded(true);
    })();
  }, []);

  // حفظ تلقائي بعد أي تغيير
  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s)).catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, [s, loaded]);

  const isRTL = s.dir === "rtl" || (s.dir === "auto" && detectRtl(s.text));
  const lang = s.lang === "auto" ? (isRTL ? "ar" : "en") : s.lang;
  const ar = lang === "ar";

  const exW = Math.min(4000, Math.max(200, Number(s.width) || 1080));
  const customH = Math.min(6000, Math.max(200, Number(s.height) || 1350));
  const isCustom = s.sizeMode === "custom";
  const designH = isCustom ? (BASE_W * customH) / exW : measuredH;
  const exH = isCustom ? customH : Math.round((exW * measuredH) / BASE_W);

  const previewWidth = Math.min(Math.max(width - 40, 280), 680);
  const scale = previewWidth / BASE_W;
  const avatar = s.avatarUri && !avatarFailed ? { uri: s.avatarUri } : PROFILE_IMAGE;

  const pickImage = async (square: boolean) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: square,
      aspect: square ? [1, 1] : undefined,
      quality: 1,
    });
    if (result.canceled || !result.assets[0]) return null;
    return result.assets[0];
  };

  const handlePickAvatar = async () => {
    const asset = await pickImage(true);
    if (!asset) return;
    setAvatarFailed(false);
    set("avatarUri", asset.uri);
  };

  const handlePickAttached = async () => {
    const asset = await pickImage(false);
    if (!asset) return;
    const ratio = asset.width && asset.height ? asset.width / asset.height : 16 / 9;
    setAttached({ uri: asset.uri, ratio: Math.min(Math.max(ratio, 0.5), 2.5) });
  };

  const handleSave = async () => {
    if (!s.text.trim()) {
      setNotice("اكتب نصًا أولًا");
      return;
    }
    try {
      const uri = await captureRef(cardRef, {
        format: "png",
        quality: 1,
        result: "tmpfile",
        width: exW,
        height: exH,
      });
      const fileName = `${(s.handle || "tweet").replace(/[^\w-]/g, "") || "tweet"}-${Date.now()}.png`;
      if (Platform.OS === "web") {
        const link = document.createElement("a");
        link.href = uri;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setNotice(`تم تنزيل الصورة (${exW}×${exH})`);
        return;
      }
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: "مشاركة البطاقة", UTI: "public.png" });
        setNotice(`تم تجهيز الصورة (${exW}×${exH})`);
      } else {
        Alert.alert("المشاركة غير متاحة", "جرّب من جهاز آخر.");
      }
    } catch {
      Alert.alert("تعذر حفظ البطاقة", "جرّب مرة أخرى بعد لحظات.");
    }
  };

  const handleReset = () => {
    Alert.alert("إعادة الضبط", "هترجع كل الإعدادات والنص للوضع الافتراضي.", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "إعادة ضبط",
        style: "destructive",
        onPress: () => {
          setS(DEFAULTS);
          setAttached(null);
          setAvatarFailed(false);
          setStamp(new Date());
        },
      },
    ]);
  };

  const applyPreset = (mode: "auto" | "custom", w: string, h: string) => {
    setS((p) => ({ ...p, sizeMode: mode, width: w, height: h }));
  };

  return (
    <SafeAreaView style={styles.flex} edges={["top", "left", "right"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topBar}>
            <Text style={styles.pageTitle}>حوّل كلامك إلى تويتة</Text>
          </View>

          {/* المحتوى */}
          <View style={styles.editorCard}>
            <Text style={styles.sectionLabel}>نص التويتة</Text>
            <TextInput
              multiline
              value={s.text}
              onChangeText={(v) => set("text", v)}
              placeholder="اكتب نصك هنا..."
              placeholderTextColor="#9aa0a8"
              textAlign="right"
              selectionColor="#2D8CFF"
              style={styles.textInput}
            />
            <View style={styles.highlightRow}>
              <TextInput
                value={s.highlight}
                onChangeText={(v) => set("highlight", v)}
                placeholder="الكلمة المميّزة"
                placeholderTextColor="#a8adb4"
                textAlign="right"
                style={styles.highlightInput}
              />
              <Text style={styles.highlightLabel}>تمييز كلمة (يتفعّل من المظهر)</Text>
            </View>
          </View>

          {/* المعاينة */}
          <View style={styles.previewHeading}>
            <Text style={styles.counter}>{`${exW}×${exH}`}</Text>
            <View>
              <Text style={styles.sectionLabel}>المعاينة</Text>
              <Text style={styles.sectionHint}>{notice}</Text>
            </View>
          </View>

          <View
            style={[
              styles.previewWrap,
              { width: previewWidth, height: designH * scale },
              s.shadow && styles.previewShadow,
            ]}
          >
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: BASE_W,
                height: designH,
                transform: [
                  { translateX: -(BASE_W * (1 - scale)) / 2 },
                  { translateY: -(designH * (1 - scale)) / 2 },
                  { scale },
                ],
              }}
            >
              <TweetCard
                s={s}
                isRTL={isRTL}
                ar={ar}
                stamp={stamp}
                avatar={avatar}
                attached={attached}
                fixedHeight={isCustom ? designH : undefined}
                cardRef={cardRef}
                onLayoutH={setMeasuredH}
                onAvatarError={() => setAvatarFailed(true)}
              />
            </View>
          </View>

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}>
            <Text style={styles.saveIcon}>↓</Text>
            <Text style={styles.saveText}>حفظ / مشاركة كصورة</Text>
          </Pressable>

          {/* الإعدادات */}
          <Text style={styles.settingsTitle}>الإعدادات</Text>

          <Section
            title="الهوية"
            hint="الاسم والصورة والتوثيق"
            open={openSection === "identity"}
            onToggle={() => toggleSection("identity")}
          >
            <Field label="الاسم" value={s.name} onChange={(v) => set("name", v)} />
            <Field label="اسم المستخدم (@)" value={s.handle} onChange={(v) => set("handle", v)} ltr />
            <Row label="علامة التوثيق">
              <Segment<BadgeKey>
                value={s.badge}
                onChange={(v) => set("badge", v)}
                options={[
                  { value: "none", label: "بدون" },
                  { value: "blue", label: "أزرق" },
                  { value: "gold", label: "ذهبي" },
                  { value: "gray", label: "رمادي" },
                ]}
              />
            </Row>
            <Row label="أيقونة أعلى البطاقة">
              <Segment<Settings["headerIcon"]>
                value={s.headerIcon}
                onChange={(v) => set("headerIcon", v)}
                options={[
                  { value: "none", label: "بدون" },
                  { value: "x", label: "X" },
                  { value: "more", label: "•••" },
                ]}
              />
            </Row>
            <Toggle label="سطر وصف تحت الاسم" value={s.showBio} onChange={(v) => set("showBio", v)} />
            {s.showBio && <Field label="الوصف" value={s.bio} onChange={(v) => set("bio", v)} />}
            <View style={styles.buttonsRow}>
              {s.avatarUri && (
                <Pressable
                  onPress={() => {
                    setAvatarFailed(false);
                    set("avatarUri", null);
                  }}
                  style={styles.ghostBtn}
                >
                  <Text style={styles.ghostBtnText}>الصورة الافتراضية</Text>
                </Pressable>
              )}
              <Pressable onPress={handlePickAvatar} style={styles.photoButton}>
                <Text style={styles.photoButtonText}>اختيار صورة شخصية</Text>
                <Image source={avatar} style={styles.settingsAvatar} />
              </Pressable>
            </View>
          </Section>

          <Section
            title="تفاصيل التويتة"
            hint="الوقت والمشاهدات والتفاعل والصورة"
            open={openSection === "details"}
            onToggle={() => toggleSection("details")}
          >
            <Row label="التاريخ والوقت">
              <Segment<Settings["dateMode"]>
                value={s.dateMode}
                onChange={(v) => {
                  if (v === "auto") setStamp(new Date());
                  set("dateMode", v);
                }}
                options={[
                  { value: "hidden", label: "إخفاء" },
                  { value: "auto", label: "الآن" },
                  { value: "custom", label: "مخصص" },
                ]}
              />
            </Row>
            {s.dateMode === "custom" && (
              <Field
                label="نص التاريخ"
                value={s.customDate}
                onChange={(v) => set("customDate", v)}
                placeholder="١٠:٤٢ م · ١٣ ديسمبر ٢٠٢٦"
              />
            )}
            <Row label="التطبيق (via)">
              <Segment<ViaKey>
                value={s.via}
                onChange={(v) => set("via", v)}
                options={[
                  { value: "none", label: "بدون" },
                  { value: "iphone", label: "iPhone" },
                  { value: "android", label: "Android" },
                  { value: "web", label: "Web" },
                  { value: "custom", label: "مخصص" },
                ]}
              />
            </Row>
            {s.via === "custom" && (
              <Field label="اسم التطبيق" value={s.customVia} onChange={(v) => set("customVia", v)} ltr />
            )}
            <Toggle label="عدد المشاهدات" value={s.showViews} onChange={(v) => set("showViews", v)} />
            {s.showViews && <Field label="المشاهدات" value={s.views} onChange={(v) => set("views", v)} numeric ltr />}
            <Toggle label="صف الإحصائيات" value={s.showStats} onChange={(v) => set("showStats", v)} />
            {s.showStats && (
              <>
                <Field label="إعادة النشر" value={s.reposts} onChange={(v) => set("reposts", v)} numeric ltr />
                <Field label="الاقتباسات" value={s.quotes} onChange={(v) => set("quotes", v)} numeric ltr />
                <Field label="الإعجابات" value={s.likes} onChange={(v) => set("likes", v)} numeric ltr />
                <Field label="الإشارات المرجعية" value={s.bookmarks} onChange={(v) => set("bookmarks", v)} numeric ltr />
                <Text style={styles.hint}>أي رقم تساويه 0 بيختفي من البطاقة، زي تويتر الحقيقي.</Text>
              </>
            )}
            <Toggle label="صف الأيقونات (رد، لايك...)" value={s.showActions} onChange={(v) => set("showActions", v)} />
            <View style={styles.buttonsRow}>
              {attached && (
                <Pressable onPress={() => setAttached(null)} style={styles.ghostBtn}>
                  <Text style={styles.ghostBtnText}>إزالة الصورة</Text>
                </Pressable>
              )}
              <Pressable onPress={handlePickAttached} style={styles.photoButton}>
                <Text style={styles.photoButtonText}>{attached ? "تغيير الصورة المرفقة" : "إرفاق صورة بالتويتة"}</Text>
              </Pressable>
            </View>
          </Section>

          <Section
            title="المظهر"
            hint="الثيم والألوان والأحجام والاتجاه"
            open={openSection === "look"}
            onToggle={() => toggleSection("look")}
          >
            <Row label="الثيم">
              <Segment<ThemeKey>
                value={s.theme}
                onChange={(v) => set("theme", v)}
                options={[
                  { value: "light", label: "فاتح" },
                  { value: "dim", label: "خافت" },
                  { value: "dark", label: "داكن" },
                ]}
              />
            </Row>
            <Row label="لون الروابط والهاشتاج">
              <Swatches colors={ACCENTS} value={s.accent} onChange={(v) => set("accent", v)} />
            </Row>
            <Row label="حجم النص">
              <Stepper value={s.textSize} min={18} max={72} step={2} onChange={(v) => set("textSize", v)} />
            </Row>
            <Row label="حجم باقي العناصر">
              <Stepper value={s.uiScale} min={70} max={160} step={5} suffix="%" onChange={(v) => set("uiScale", v)} />
            </Row>
            <Toggle label="النص بخط عريض" value={s.textBold} onChange={(v) => set("textBold", v)} />
            <Toggle label="تلوين الهاشتاج والمنشن والروابط" value={s.autoLink} onChange={(v) => set("autoLink", v)} />
            <Toggle label="تمييز الكلمة بخلفية" value={s.highlightOn} onChange={(v) => set("highlightOn", v)} />
            {s.highlightOn && (
              <Row label="لون التمييز">
                <Swatches colors={HL_COLORS} value={s.hlColor} onChange={(v) => set("hlColor", v)} />
              </Row>
            )}
            <Row label="اتجاه البطاقة">
              <Segment<DirKey>
                value={s.dir}
                onChange={(v) => set("dir", v)}
                options={[
                  { value: "auto", label: "تلقائي" },
                  { value: "rtl", label: "عربي" },
                  { value: "ltr", label: "إنجليزي" },
                ]}
              />
            </Row>
            <Row label="لغة الأرقام والعناوين">
              <Segment<LangKey>
                value={s.lang}
                onChange={(v) => set("lang", v)}
                options={[
                  { value: "auto", label: "تلقائي" },
                  { value: "ar", label: "عربي" },
                  { value: "en", label: "English" },
                ]}
              />
            </Row>
            <Row label="هامش البطاقة">
              <Stepper value={s.padding} min={12} max={90} step={4} onChange={(v) => set("padding", v)} />
            </Row>
            <Row label="استدارة الحواف">
              <Stepper value={s.radius} min={0} max={48} step={4} onChange={(v) => set("radius", v)} />
            </Row>
            <Toggle label="إطار حول البطاقة" value={s.border} onChange={(v) => set("border", v)} />
            <Toggle label="ظل في المعاينة" value={s.shadow} onChange={(v) => set("shadow", v)} />
          </Section>

          <Section
            title="مقاس الصورة"
            hint={isCustom ? `${exW} × ${exH} px` : `العرض ${exW} px والارتفاع تلقائي`}
            open={openSection === "size"}
            onToggle={() => toggleSection("size")}
          >
            <Row label="الارتفاع">
              <Segment<Settings["sizeMode"]>
                value={s.sizeMode}
                onChange={(v) => set("sizeMode", v)}
                options={[
                  { value: "auto", label: "تلقائي مع النص" },
                  { value: "custom", label: "مقاس ثابت" },
                ]}
              />
            </Row>
            <Field label="العرض (px)" value={s.width} onChange={(v) => set("width", v)} numeric ltr />
            {isCustom && <Field label="الارتفاع (px)" value={s.height} onChange={(v) => set("height", v)} numeric ltr />}
            {isCustom && (
              <Row label="مكان المحتوى">
                <Segment<Settings["vAlign"]>
                  value={s.vAlign}
                  onChange={(v) => set("vAlign", v)}
                  options={[
                    { value: "top", label: "أعلى" },
                    { value: "center", label: "منتصف" },
                  ]}
                />
              </Row>
            )}
            <Text style={styles.settingsTitleSmall}>مقاسات جاهزة</Text>
            <View style={styles.chips}>
              <Pressable style={styles.chip} onPress={() => applyPreset("auto", "1080", s.height)}>
                <Text style={styles.chipText}>تويتة 1080</Text>
              </Pressable>
              <Pressable style={styles.chip} onPress={() => applyPreset("custom", "1824", "2280")}>
                <Text style={styles.chipText}>4:5 · 1824×2280</Text>
              </Pressable>
              <Pressable style={styles.chip} onPress={() => applyPreset("custom", "1080", "1080")}>
                <Text style={styles.chipText}>1:1 · 1080</Text>
              </Pressable>
              <Pressable style={styles.chip} onPress={() => applyPreset("custom", "1080", "1920")}>
                <Text style={styles.chipText}>9:16 · 1080×1920</Text>
              </Pressable>
            </View>
          </Section>

          <View style={styles.bottomButtons}>
            <Pressable onPress={() => setStamp(new Date())} style={styles.ghostBtn}>
              <Text style={styles.ghostBtnText}>تحديث الوقت للحظة الحالية</Text>
            </Pressable>
            <Pressable onPress={handleReset} style={styles.dangerBtn}>
              <Text style={styles.dangerBtnText}>إعادة ضبط كل الإعدادات</Text>
            </Pressable>
          </View>
          <Text style={styles.footerNote}>الإعدادات بتتحفظ تلقائيًا على جهازك.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ───────────────────────── الأنماط ───────────────────────── */

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f7f8fa" },
  scrollContent: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 48, alignItems: "center" },
  topBar: { width: "100%", maxWidth: 680, marginBottom: 16 },
  pageTitle: { color: "#111318", fontSize: 25, fontWeight: "800", textAlign: "right" },
  pressed: { opacity: 0.82 },
  hint: { color: "#9299a2", fontSize: 11, textAlign: "right", marginTop: 6 },

  editorCard: {
    width: "100%",
    maxWidth: 680,
    backgroundColor: "#ffffff",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e9ebef",
  },
  sectionLabel: { color: "#17191e", fontSize: 15, fontWeight: "800", textAlign: "right" },
  sectionHint: { color: "#8a9099", fontSize: 11, marginTop: 3, textAlign: "right" },
  textInput: {
    minHeight: 116,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#fbfcfd",
    color: "#14161a",
    fontSize: 18,
    lineHeight: 30,
    paddingHorizontal: 15,
    paddingVertical: 13,
    writingDirection: "rtl",
  },
  highlightRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12, marginTop: 12 },
  highlightLabel: { flex: 1, color: "#6b727c", fontSize: 12, textAlign: "right" },
  highlightInput: {
    width: "42%",
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d9eaff",
    backgroundColor: "#f4f9ff",
    color: "#1c4b80",
    paddingHorizontal: 12,
    fontSize: 13,
    writingDirection: "rtl",
  },

  previewHeading: {
    width: "100%",
    maxWidth: 680,
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 26,
    marginBottom: 12,
  },
  counter: { color: "#9ba0a8", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  previewWrap: { overflow: "hidden", backgroundColor: "transparent" },
  previewShadow: {
    shadowColor: "#26313e",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 4,
  },
  saveButton: {
    width: "100%",
    maxWidth: 680,
    height: 52,
    marginTop: 18,
    borderRadius: 15,
    backgroundColor: "#2D8CFF",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  saveIcon: { color: "#ffffff", fontSize: 22, lineHeight: 24, fontWeight: "700" },
  saveText: { color: "#ffffff", fontSize: 14, fontWeight: "800" },

  settingsTitle: {
    width: "100%",
    maxWidth: 680,
    color: "#111318",
    fontSize: 19,
    fontWeight: "800",
    textAlign: "right",
    marginTop: 30,
    marginBottom: 10,
  },
  settingsTitleSmall: { color: "#30343b", fontSize: 12, fontWeight: "800", textAlign: "right", marginTop: 14, marginBottom: 8 },
  section: {
    width: "100%",
    maxWidth: 680,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e9ebef",
    marginBottom: 10,
    overflow: "hidden",
  },
  sectionHeader: { minHeight: 60, paddingHorizontal: 16, flexDirection: "row-reverse", alignItems: "center" },
  chevron: { color: "#2D8CFF", fontSize: 22, fontWeight: "800", marginEnd: 12 },
  sectionBody: { paddingHorizontal: 16, paddingBottom: 16, borderTopWidth: 1, borderTopColor: "#f0f1f3" },

  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 14,
    gap: 10,
  },
  rowLabel: { flexShrink: 1, color: "#272a30", fontSize: 13, fontWeight: "700", textAlign: "right" },
  rowControl: { flexShrink: 1, alignItems: "flex-start" },

  segment: {
    flexDirection: "row-reverse",
    backgroundColor: "#f0f2f5",
    borderRadius: 11,
    padding: 3,
    flexWrap: "wrap",
  },
  segmentItem: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 9 },
  segmentActive: { backgroundColor: "#111318" },
  segmentText: { color: "#4b5059", fontSize: 12, fontWeight: "700" },
  segmentTextActive: { color: "#ffffff" },

  stepper: { flexDirection: "row", alignItems: "center", gap: 6 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#f0f2f5",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnText: { color: "#111318", fontSize: 18, fontWeight: "800", lineHeight: 22 },
  stepValue: { minWidth: 48, textAlign: "center", color: "#111318", fontSize: 14, fontWeight: "800" },

  swatches: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  swatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: "transparent" },
  swatchActive: { borderColor: "#111318" },

  field: { paddingTop: 12 },
  fieldLabel: { color: "#272a30", fontSize: 12, fontWeight: "700", textAlign: "right", marginBottom: 6 },
  fieldInput: {
    height: 43,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#dce0e6",
    backgroundColor: "#fbfcfd",
    color: "#15181d",
    paddingHorizontal: 12,
    fontSize: 14,
  },

  buttonsRow: { flexDirection: "row-reverse", gap: 10, marginTop: 16, flexWrap: "wrap" },
  photoButton: {
    flex: 1,
    minWidth: 160,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d9eaff",
    backgroundColor: "#f4f9ff",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  photoButtonText: { color: "#2166aa", fontSize: 13, fontWeight: "800" },
  settingsAvatar: { width: 32, height: 32, borderRadius: 16 },
  ghostBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#f0f2f5",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  ghostBtnText: { color: "#30343b", fontSize: 13, fontWeight: "700" },
  dangerBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#fff1f1",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  dangerBtnText: { color: "#c0392b", fontSize: 13, fontWeight: "800" },
  bottomButtons: { width: "100%", maxWidth: 680, gap: 10, marginTop: 6 },

  chips: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f4f9ff",
    borderWidth: 1,
    borderColor: "#d9eaff",
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: { color: "#2166aa", fontSize: 12, fontWeight: "800" },

  footerNote: { color: "#9aa0a8", fontSize: 11, marginTop: 14, textAlign: "center" },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <HomeScreen />
    </SafeAreaProvider>
  );
}
