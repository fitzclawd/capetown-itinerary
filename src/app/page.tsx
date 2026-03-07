"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";

/* ── Types ── */
type ActivityType = "food" | "nature" | "culture" | "adventure";

type Activity = {
  id?: string;
  time: string;
  description: string;
  type: ActivityType;
};

type DayData = {
  id?: string;
  dayNumber: number;
  dayName: string;
  title: string;
  subtitle?: string;
  activities: Activity[];
  highlight?: string;
  isBirthday?: boolean;
  hardRule?: string;
};

/* ── Hardcoded fallback data ── */
const fallbackDays: DayData[] = [
  {
    dayNumber: 1, dayName: "Saturday", title: "Arrival & Easy Start",
    subtitle: "Touch down, breathe in the Atlantic air",
    activities: [
      { time: "Arrival", description: "Arrive + settle in", type: "adventure" },
      { time: "Lunch", description: "Oranjezicht City Farm Market — outdoor food stalls, ocean views", type: "food" },
      { time: "Afternoon", description: "Sea Point Promenade or V&A Waterfront", type: "adventure" },
      { time: "Dinner", description: "Casual — keep it low-key", type: "food" },
    ],
  },
  {
    dayNumber: 2, dayName: "Sunday", title: "Cape Peninsula Loop",
    subtitle: 'The "wow" day — penguins, cliffs, and golden hour',
    activities: [
      { time: "Morning", description: "Muizenberg → Kalk Bay (Olympia Bakery) → Boulders Beach (penguins 🐧)", type: "nature" },
      { time: "Lunch", description: "Two Oceans Restaurant at Cape Point, or fish & chips in Simon's Town", type: "food" },
      { time: "Afternoon", description: "Cape of Good Hope → Cape Point → Chapman's Peak (afternoon light!)", type: "nature" },
      { time: "Sunset", description: "Camps Bay drinks with the Twelve Apostles glowing", type: "food" },
    ],
  },
  {
    dayNumber: 3, dayName: "Monday", title: "Table Mountain + City",
    subtitle: "The iconic ascent, botanical wonder, and colourful streets",
    hardRule: "If cloud-free, GO. If not, swap with Tuesday.",
    activities: [
      { time: "Morning", description: "Table Mountain cableway — the top of the world", type: "nature" },
      { time: "Lunch", description: "Kirstenbosch Tea Room", type: "food" },
      { time: "Afternoon", description: "Kirstenbosch Gardens + Boomslang walkway → Bo-Kaap", type: "culture" },
      { time: "Dinner", description: "Kloof Street House — Victorian elegance meets Cape cuisine", type: "food" },
    ],
  },
  {
    dayNumber: 4, dayName: "Tuesday", title: "Lion's Head Sunrise + Chill",
    subtitle: "Golden hour hike, then pure relaxation",
    isBirthday: true,
    highlight: "🎂 Happy 30th! Tonight we celebrate in style.",
    activities: [
      { time: "Early AM", description: "Lion's Head sunrise hike (split group — hikers vs sleep-in)", type: "adventure" },
      { time: "Breakfast", description: "Jarryds or Clarkes, Sea Point", type: "food" },
      { time: "Afternoon", description: "Clifton Beach — turquoise water, white sand, no worries", type: "adventure" },
      { time: "Evening", description: "🎂 Sister's 30th — Beau Constantia OR The Pot Luck Club", type: "food" },
    ],
  },
  {
    dayNumber: 5, dayName: "Wednesday", title: "Franschhoek Wine Day",
    subtitle: "Rolling vineyards, world-class wine, long lunch",
    activities: [
      { time: "Morning", description: "Franschhoek Wine Tram — Pink or Blue line, 3–4 estates", type: "culture" },
      { time: "Lunch", description: "Haute Cabrière or Rickety Bridge", type: "food" },
      { time: "Afternoon", description: "Browse the village → private driver back", type: "culture" },
      { time: "Dinner", description: "Light / skip — you've earned it", type: "food" },
    ],
  },
  {
    dayNumber: 6, dayName: "Thursday", title: "Langebaan + Strandloper",
    subtitle: "Turquoise lagoon and barefoot beach braai",
    activities: [
      { time: "Day Trip", description: "West Coast National Park — turquoise lagoon", type: "nature" },
      { time: "Lunch–Dinner", description: "Die Strandloper — barefoot beach braai, 10-course seafood feast", type: "food" },
      { time: "Evening", description: "Gelato only — nothing else needed", type: "food" },
    ],
  },
  {
    dayNumber: 7, dayName: "Friday", title: "Departure",
    subtitle: "One last espresso, one last view",
    activities: [
      { time: "Morning", description: "Relaxed breakfast → shopping → airport", type: "adventure" },
    ],
  },
];

const typeConfig = {
  food: { emoji: "🍽️", badge: "badge-food", label: "Food & Drink" },
  nature: { emoji: "🏔️", badge: "badge-nature", label: "Nature" },
  culture: { emoji: "🎨", badge: "badge-culture", label: "Culture" },
  adventure: { emoji: "🌊", badge: "badge-adventure", label: "Adventure" },
};

const activityTypes: ActivityType[] = ["food", "nature", "culture", "adventure"];

/* ── Inline editable text ── */
function EditableText({
  value,
  onSave,
  editing,
  className,
  tag: Tag = "span",
  placeholder,
}: {
  value: string;
  onSave: (v: string) => void;
  editing: boolean;
  className?: string;
  tag?: "span" | "p" | "h3";
  placeholder?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [local, setLocal] = useState(value);

  useEffect(() => { setLocal(value); }, [value]);

  if (!editing) {
    return <Tag className={className}>{value || placeholder}</Tag>;
  }

  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      contentEditable
      suppressContentEditableWarning
      className={`${className} outline-none ring-1 ring-teal/30 rounded px-1 -mx-1 focus:ring-teal/60 transition-all`}
      onBlur={() => {
        const text = ref.current?.textContent || "";
        if (text !== value) onSave(text);
      }}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === "Enter") { e.preventDefault(); (e.target as HTMLElement).blur(); }
      }}
      dangerouslySetInnerHTML={{ __html: local }}
    />
  );
}

/* ── Activity Item ── */
function ActivityItem({
  activity,
  editing,
  onUpdate,
  onDelete,
}: {
  activity: Activity;
  editing: boolean;
  onUpdate: (field: string, value: string) => void;
  onDelete: () => void;
}) {
  const config = typeConfig[activity.type];
  return (
    <div className="flex items-start gap-3 py-3 group relative">
      {editing ? (
        <select
          value={activity.type}
          onChange={(e) => onUpdate("type", e.target.value)}
          className="shrink-0 mt-0.5 text-xs rounded-full px-2 py-1 border border-navy/20 bg-sand/80 text-navy cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal/40"
        >
          {activityTypes.map((t) => (
            <option key={t} value={t}>{typeConfig[t].emoji} {typeConfig[t].label}</option>
          ))}
        </select>
      ) : (
        <span className={`shrink-0 mt-0.5 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium tracking-wide ${config.badge}`}>
          {config.emoji}
        </span>
      )}
      <div className="flex-1 min-w-0">
        <EditableText
          value={activity.time}
          onSave={(v) => onUpdate("time_label", v)}
          editing={editing}
          className="text-xs font-semibold uppercase tracking-[0.15em] text-terracotta"
          tag="span"
        />
        <EditableText
          value={activity.description}
          onSave={(v) => onUpdate("description", v)}
          editing={editing}
          className="text-navy/80 text-[15px] leading-relaxed mt-0.5 block"
          tag="p"
        />
      </div>
      {editing && (
        <button
          onClick={onDelete}
          className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-terracotta/60 hover:text-terracotta text-lg leading-none mt-1"
          title="Delete activity"
        >
          ×
        </button>
      )}
    </div>
  );
}

/* ── Add Activity Form ── */
function AddActivityForm({
  onAdd,
  onCancel,
}: {
  onAdd: (a: { time_label: string; description: string; type: ActivityType }) => void;
  onCancel: () => void;
}) {
  const [timeLabel, setTimeLabel] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<ActivityType>("adventure");

  return (
    <div className="mt-3 p-4 rounded-lg border border-teal/20 bg-sand/60 space-y-3 animate-fade-in">
      <div className="flex gap-2">
        <input
          value={timeLabel}
          onChange={(e) => setTimeLabel(e.target.value)}
          placeholder="Time (e.g. Morning)"
          className="flex-1 text-xs uppercase tracking-wider px-3 py-2 rounded-md border border-navy/15 bg-white/60 text-navy placeholder:text-navy/30 focus:outline-none focus:ring-1 focus:ring-teal/40"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as ActivityType)}
          className="text-xs px-3 py-2 rounded-md border border-navy/15 bg-white/60 text-navy focus:outline-none focus:ring-1 focus:ring-teal/40"
        >
          {activityTypes.map((t) => (
            <option key={t} value={t}>{typeConfig[t].emoji} {typeConfig[t].label}</option>
          ))}
        </select>
      </div>
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What's happening?"
        className="w-full text-sm px-3 py-2 rounded-md border border-navy/15 bg-white/60 text-navy placeholder:text-navy/30 focus:outline-none focus:ring-1 focus:ring-teal/40"
      />
      <div className="flex gap-2 justify-end">
        <button onClick={onCancel} className="text-xs text-navy/40 hover:text-navy/60 px-3 py-1.5 transition-colors">Cancel</button>
        <button
          onClick={() => {
            if (timeLabel && description) {
              onAdd({ time_label: timeLabel, description, type });
            }
          }}
          className="text-xs bg-teal text-white px-4 py-1.5 rounded-full hover:bg-teal/90 transition-colors font-medium"
        >
          Add
        </button>
      </div>
    </div>
  );
}

/* ── Hard Rule Callout ── */
function HardRuleCallout({ text }: { text: string }) {
  return (
    <div className="my-4 p-4 rounded-lg bg-terracotta/10 border border-terracotta/30 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-terracotta" />
      <div className="flex items-start gap-2 pl-3">
        <span className="text-lg">⚡</span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta mb-1">Hard Rule</p>
          <p className="text-navy/80 text-sm leading-relaxed">{text}</p>
        </div>
      </div>
    </div>
  );
}

/* ── Birthday Banner ── */
function BirthdayBanner() {
  return (
    <div className="my-4 p-5 rounded-xl bg-gradient-to-r from-gold/20 via-terracotta/10 to-gold/20 border border-gold/40 text-center relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        {[...Array(6)].map((_, i) => (
          <span
            key={i}
            className="birthday-sparkle absolute text-gold text-lg"
            style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%`, animationDelay: `${i * 0.3}s` }}
          >
            ✦
          </span>
        ))}
      </div>
      <p className="font-display text-xl text-navy relative z-10">🎂 Happy 30th Birthday!</p>
      <p className="text-sm text-navy/60 mt-1 relative z-10">Tonight we celebrate in style</p>
    </div>
  );
}

/* ── Day Card (activities section) ── */
function DayContent({
  day,
  editing,
  onUpdateDay,
  onUpdateActivity,
  onDeleteActivity,
  onAddActivity,
}: {
  day: DayData;
  editing: boolean;
  onUpdateDay: (field: string, value: string) => void;
  onUpdateActivity: (actIdx: number, field: string, value: string) => void;
  onDeleteActivity: (actIdx: number) => void;
  onAddActivity: (a: { time_label: string; description: string; type: ActivityType }) => void;
}) {
  const [adding, setAdding] = useState(false);

  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal mb-1">{day.dayName}</p>
      <EditableText
        value={day.title}
        onSave={(v) => onUpdateDay("title", v)}
        editing={editing}
        className="font-display text-2xl lg:text-3xl text-navy leading-tight"
        tag="h3"
      />
      {(day.subtitle || editing) && (
        <EditableText
          value={day.subtitle || ""}
          onSave={(v) => onUpdateDay("subtitle", v)}
          editing={editing}
          className="text-sm text-navy/50 italic mt-2 block"
          tag="p"
          placeholder="Add subtitle…"
        />
      )}
      {day.hardRule && <HardRuleCallout text={day.hardRule} />}
      {day.isBirthday && <BirthdayBanner />}
      <div className="divide-y divide-navy/5 mt-3">
        {day.activities.map((a, i) => (
          <ActivityItem
            key={a.id || i}
            activity={a}
            editing={editing}
            onUpdate={(field, value) => onUpdateActivity(i, field, value)}
            onDelete={() => onDeleteActivity(i)}
          />
        ))}
      </div>
      {editing && !adding && (
        <button
          onClick={() => setAdding(true)}
          className="mt-2 text-xs text-teal/70 hover:text-teal transition-colors flex items-center gap-1"
        >
          <span className="text-base leading-none">+</span> Add activity
        </button>
      )}
      {editing && adding && (
        <AddActivityForm
          onAdd={(a) => { onAddActivity(a); setAdding(false); }}
          onCancel={() => setAdding(false)}
        />
      )}
    </>
  );
}

function DayCard({
  day,
  index,
  editing,
  onUpdateDay,
  onUpdateActivity,
  onDeleteActivity,
  onAddActivity,
}: {
  day: DayData;
  index: number;
  editing: boolean;
  onUpdateDay: (field: string, value: string) => void;
  onUpdateActivity: (actIdx: number, field: string, value: string) => void;
  onDeleteActivity: (actIdx: number) => void;
  onAddActivity: (a: { time_label: string; description: string; type: ActivityType }) => void;
}) {
  const isEven = index % 2 === 0;
  const contentProps = { day, editing, onUpdateDay, onUpdateActivity, onDeleteActivity, onAddActivity };

  return (
    <div className="day-card relative">
      {/* Mobile */}
      <div className="md:hidden">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-14 h-14 rounded-full bg-navy flex items-center justify-center shrink-0">
            <span className="font-display text-xl text-sand">{day.dayNumber}</span>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">{day.dayName}</p>
            <h3 className="font-display text-xl text-navy leading-tight">{day.title}</h3>
          </div>
        </div>
        {day.subtitle && <p className="text-sm text-navy/50 italic mb-3 pl-[68px]">{day.subtitle}</p>}
        <div className="ml-[68px]">
          {day.hardRule && <HardRuleCallout text={day.hardRule} />}
          {day.isBirthday && <BirthdayBanner />}
          <div className="divide-y divide-navy/5">
            {day.activities.map((a, i) => (
              <ActivityItem
                key={a.id || i}
                activity={a}
                editing={editing}
                onUpdate={(field, value) => onUpdateActivity(i, field, value)}
                onDelete={() => onDeleteActivity(i)}
              />
            ))}
          </div>
          {editing && (
            <AddActivityInline day={day} onAddActivity={onAddActivity} />
          )}
        </div>
      </div>

      {/* Desktop: staggered timeline */}
      <div className="hidden md:grid md:grid-cols-[1fr_80px_1fr] items-start gap-6">
        {isEven ? (
          <>
            <div className="text-right pr-4">
              <DayContent {...contentProps} />
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-navy flex items-center justify-center shadow-lg shadow-navy/20">
                <span className="font-display text-2xl text-sand">{day.dayNumber}</span>
              </div>
            </div>
            <div />
          </>
        ) : (
          <>
            <div />
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-navy flex items-center justify-center shadow-lg shadow-navy/20">
                <span className="font-display text-2xl text-sand">{day.dayNumber}</span>
              </div>
            </div>
            <div className="pl-4">
              <DayContent {...contentProps} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* small helper for mobile add-activity */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function AddActivityInline({ day, onAddActivity }: { day: DayData; onAddActivity: (a: { time_label: string; description: string; type: ActivityType }) => void }) {
  const [adding, setAdding] = useState(false);
  if (!adding) {
    return (
      <button onClick={() => setAdding(true)} className="mt-2 text-xs text-teal/70 hover:text-teal transition-colors flex items-center gap-1">
        <span className="text-base leading-none">+</span> Add activity
      </button>
    );
  }
  return <AddActivityForm onAdd={(a) => { onAddActivity(a); setAdding(false); }} onCancel={() => setAdding(false)} />;
}

/* ── Password Modal ── */
function PasswordModal({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const submit = () => {
    if (pw === "1286") {
      localStorage.setItem("ct-edit-auth", "1");
      onSuccess();
    } else {
      setError(true);
      setPw("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-sm" onClick={onCancel}>
      <div className="bg-sand rounded-xl p-6 shadow-2xl max-w-xs w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <p className="font-display text-lg text-navy mb-3">Enter password</p>
        <input
          ref={inputRef}
          type="password"
          value={pw}
          onChange={(e) => { setPw(e.target.value); setError(false); }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          className={`w-full px-3 py-2 rounded-lg border ${error ? "border-terracotta" : "border-navy/20"} bg-white/60 text-navy focus:outline-none focus:ring-1 focus:ring-teal/40`}
          placeholder="Password"
        />
        {error && <p className="text-xs text-terracotta mt-1">Incorrect password</p>}
        <div className="flex gap-2 mt-4 justify-end">
          <button onClick={onCancel} className="text-xs text-navy/40 hover:text-navy/60 px-3 py-1.5">Cancel</button>
          <button onClick={submit} className="text-xs bg-navy text-sand px-4 py-1.5 rounded-full hover:bg-navy/90 font-medium">Enter</button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function Home() {
  const [days, setDays] = useState<DayData[]>(fallbackDays);
  const [editMode, setEditMode] = useState(false);
  const [showPwModal, setShowPwModal] = useState(false);
  const [, setLoaded] = useState(false);

  /* Fetch from Supabase on mount */
  useEffect(() => {
    async function fetchData() {
      if (!supabase) { setLoaded(true); return; }
      try {
        const [daysRes, actsRes] = await Promise.all([
          supabase.from("days").select("*").order("position"),
          supabase.from("activities").select("*").order("position"),
        ]);
        if (daysRes.error || actsRes.error) throw new Error("fetch failed");
        const daysData = daysRes.data || [];
        const actsData = actsRes.data || [];
        if (daysData.length === 0) { setLoaded(true); return; }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mapped: DayData[] = daysData.map((d: Record<string, any>) => ({
          id: d.id,
          dayNumber: d.day_number,
          dayName: d.day_name,
          title: d.title,
          subtitle: d.subtitle,
          hardRule: d.hard_rule,
          isBirthday: d.is_birthday,
          highlight: d.highlight,
          activities: actsData
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((a: Record<string, any>) => a.day_id === d.id)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((a: Record<string, any>) => ({ id: a.id, time: a.time_label, description: a.description, type: a.type })),
        }));
        setDays(mapped);
      } catch {
        // fallback already set
      }
      setLoaded(true);
    }
    fetchData();
  }, []);

  const toggleEdit = useCallback(() => {
    if (editMode) {
      setEditMode(false);
      return;
    }
    const authed = localStorage.getItem("ct-edit-auth") === "1";
    if (authed) {
      setEditMode(true);
    } else {
      setShowPwModal(true);
    }
  }, [editMode]);

  /* ── CRUD handlers ── */
  const updateDay = useCallback(async (dayIdx: number, field: string, value: string) => {
    setDays((prev) => {
      const copy = [...prev];
      const d = { ...copy[dayIdx] };
      if (field === "title") d.title = value;
      else if (field === "subtitle") d.subtitle = value;
      else if (field === "hard_rule") d.hardRule = value;
      copy[dayIdx] = d;
      return copy;
    });
    const day = days[dayIdx];
    if (day.id) {
      fetch(`/api/days/${day.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      }).catch(() => {});
    }
  }, [days]);

  const updateActivity = useCallback(async (dayIdx: number, actIdx: number, field: string, value: string) => {
    setDays((prev) => {
      const copy = [...prev];
      const d = { ...copy[dayIdx], activities: [...copy[dayIdx].activities] };
      const a = { ...d.activities[actIdx] };
      if (field === "time_label") a.time = value;
      else if (field === "description") a.description = value;
      else if (field === "type") a.type = value as ActivityType;
      d.activities[actIdx] = a;
      copy[dayIdx] = d;
      return copy;
    });
    const act = days[dayIdx]?.activities[actIdx];
    if (act?.id) {
      fetch(`/api/activities/${act.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      }).catch(() => {});
    }
  }, [days]);

  const deleteActivity = useCallback(async (dayIdx: number, actIdx: number) => {
    const act = days[dayIdx]?.activities[actIdx];
    setDays((prev) => {
      const copy = [...prev];
      const d = { ...copy[dayIdx], activities: copy[dayIdx].activities.filter((_, i) => i !== actIdx) };
      copy[dayIdx] = d;
      return copy;
    });
    if (act?.id) {
      fetch(`/api/activities/${act.id}`, { method: "DELETE" }).catch(() => {});
    }
  }, [days]);

  const addActivity = useCallback(async (dayIdx: number, a: { time_label: string; description: string; type: ActivityType }) => {
    const day = days[dayIdx];
    const tempActivity: Activity = { time: a.time_label, description: a.description, type: a.type };
    setDays((prev) => {
      const copy = [...prev];
      const d = { ...copy[dayIdx], activities: [...copy[dayIdx].activities, tempActivity] };
      copy[dayIdx] = d;
      return copy;
    });
    if (day.id) {
      try {
        const res = await fetch("/api/activities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ day_id: day.id, ...a, position: day.activities.length + 1 }),
        });
        const data = await res.json();
        if (data.id) {
          setDays((prev) => {
            const copy = [...prev];
            const d = { ...copy[dayIdx], activities: [...copy[dayIdx].activities] };
            const lastIdx = d.activities.length - 1;
            d.activities[lastIdx] = { ...d.activities[lastIdx], id: data.id };
            copy[dayIdx] = d;
            return copy;
          });
        }
      } catch {}
    }
  }, [days]);

  return (
    <main className="min-h-screen bg-sand">
      {/* Edit mode toggle */}
      <button
        onClick={toggleEdit}
        className={`fixed top-4 right-4 z-50 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
          editMode
            ? "bg-teal text-white shadow-teal/30"
            : "bg-navy/80 text-sand/70 hover:bg-navy hover:text-sand shadow-navy/20"
        }`}
        title={editMode ? "Exit edit mode" : "Edit itinerary"}
      >
        {editMode ? "✓" : "✎"}
      </button>

      {showPwModal && (
        <PasswordModal
          onSuccess={() => { setShowPwModal(false); setEditMode(true); }}
          onCancel={() => setShowPwModal(false)}
        />
      )}

      {/* Hero */}
      <section className="hero-bg grain relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-sand/30 z-[2]" />
        <div className="absolute top-[15%] left-[10%] w-32 h-32 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute bottom-[20%] right-[15%] w-48 h-48 rounded-full bg-teal/10 blur-3xl" />
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <p className="text-sand/60 text-sm uppercase tracking-[0.4em] mb-6 animate-fade-in">A family journey</p>
          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-sand leading-[0.9] animate-slide-up">Cape Town</h1>
          <div className="flex items-center justify-center gap-3 mt-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <div className="w-12 h-px bg-gold/50" />
            <span className="text-3xl">🇿🇦</span>
            <div className="w-12 h-px bg-gold/50" />
          </div>
          <p className="font-display text-xl sm:text-2xl text-sand/80 mt-6 italic animate-fade-in" style={{ animationDelay: "0.5s" }}>The Ultimate Week</p>
          <p className="text-sand/40 text-sm mt-8 tracking-wide animate-fade-in" style={{ animationDelay: "0.7s" }}>Falk + 2 sisters + aunt + uncle + cousins — 6 people, 7 days</p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-fade-in" style={{ animationDelay: "1s" }}>
          <div className="w-5 h-8 rounded-full border-2 border-sand/30 flex items-start justify-center p-1">
            <div className="w-1 h-2 rounded-full bg-sand/50 animate-bounce" />
          </div>
        </div>
      </section>

      {/* Legend */}
      <section className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          {Object.values(typeConfig).map((c) => (
            <span key={c.label} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${c.badge}`}>{c.emoji} {c.label}</span>
          ))}
        </div>
      </section>

      {/* Timeline / Days */}
      <section className="relative max-w-5xl mx-auto px-6 pb-24">
        <div className="hidden md:block timeline-line" />
        <div className="space-y-16 md:space-y-20">
          {days.map((day, i) => (
            <DayCard
              key={day.id || day.dayNumber}
              day={day}
              index={i}
              editing={editMode}
              onUpdateDay={(field, value) => updateDay(i, field, value)}
              onUpdateActivity={(actIdx, field, value) => updateActivity(i, actIdx, field, value)}
              onDeleteActivity={(actIdx) => deleteActivity(i, actIdx)}
              onAddActivity={(a) => addActivity(i, a)}
            />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy text-sand/40 py-16 text-center">
        <p className="font-display text-2xl text-sand/70 mb-2">🇿🇦</p>
        <p className="text-xs uppercase tracking-[0.3em]">Cape Town Family Week</p>
        <p className="text-xs mt-2 text-sand/20">Made with love for the trip of a lifetime</p>
      </footer>
    </main>
  );
}
