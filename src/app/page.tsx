type Activity = {
  time: string;
  description: string;
  type: "food" | "nature" | "culture" | "adventure";
};

type DayData = {
  dayNumber: number;
  dayName: string;
  title: string;
  subtitle?: string;
  activities: Activity[];
  highlight?: string;
  isBirthday?: boolean;
  hardRule?: string;
};

const days: DayData[] = [
  {
    dayNumber: 1,
    dayName: "Saturday",
    title: "Arrival & Easy Start",
    subtitle: "Touch down, breathe in the Atlantic air",
    activities: [
      { time: "Arrival", description: "Arrive + settle in", type: "adventure" },
      { time: "Lunch", description: "Oranjezicht City Farm Market — outdoor food stalls, ocean views", type: "food" },
      { time: "Afternoon", description: "Sea Point Promenade or V&A Waterfront", type: "adventure" },
      { time: "Dinner", description: "Casual — keep it low-key", type: "food" },
    ],
  },
  {
    dayNumber: 2,
    dayName: "Sunday",
    title: "Cape Peninsula Loop",
    subtitle: 'The "wow" day — penguins, cliffs, and golden hour',
    activities: [
      { time: "Morning", description: "Muizenberg → Kalk Bay (Olympia Bakery) → Boulders Beach (penguins 🐧)", type: "nature" },
      { time: "Lunch", description: "Two Oceans Restaurant at Cape Point, or fish & chips in Simon's Town", type: "food" },
      { time: "Afternoon", description: "Cape of Good Hope → Cape Point → Chapman's Peak (afternoon light!)", type: "nature" },
      { time: "Sunset", description: "Camps Bay drinks with the Twelve Apostles glowing", type: "food" },
    ],
  },
  {
    dayNumber: 3,
    dayName: "Monday",
    title: "Table Mountain + City",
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
    dayNumber: 4,
    dayName: "Tuesday",
    title: "Lion's Head Sunrise + Chill",
    subtitle: "Golden hour hike, then pure relaxation",
    isBirthday: true,
    activities: [
      { time: "Early AM", description: "Lion's Head sunrise hike (split group — hikers vs sleep-in)", type: "adventure" },
      { time: "Breakfast", description: "Jarryds or Clarkes, Sea Point", type: "food" },
      { time: "Afternoon", description: "Clifton Beach — turquoise water, white sand, no worries", type: "adventure" },
      { time: "Evening", description: "🎂 Sister's 30th — Beau Constantia OR The Pot Luck Club", type: "food" },
    ],
    highlight: "🎂 Happy 30th! Tonight we celebrate in style.",
  },
  {
    dayNumber: 5,
    dayName: "Wednesday",
    title: "Franschhoek Wine Day",
    subtitle: "Rolling vineyards, world-class wine, long lunch",
    activities: [
      { time: "Morning", description: "Franschhoek Wine Tram — Pink or Blue line, 3–4 estates", type: "culture" },
      { time: "Lunch", description: "Haute Cabrière or Rickety Bridge", type: "food" },
      { time: "Afternoon", description: "Browse the village → private driver back", type: "culture" },
      { time: "Dinner", description: "Light / skip — you've earned it", type: "food" },
    ],
  },
  {
    dayNumber: 6,
    dayName: "Thursday",
    title: "Langebaan + Strandloper",
    subtitle: "Turquoise lagoon and barefoot beach braai",
    activities: [
      { time: "Day Trip", description: "West Coast National Park — turquoise lagoon", type: "nature" },
      { time: "Lunch–Dinner", description: "Die Strandloper — barefoot beach braai, 10-course seafood feast", type: "food" },
      { time: "Evening", description: "Gelato only — nothing else needed", type: "food" },
    ],
  },
  {
    dayNumber: 7,
    dayName: "Friday",
    title: "Departure",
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

function ActivityItem({ activity }: { activity: Activity }) {
  const config = typeConfig[activity.type];
  return (
    <div className="flex items-start gap-3 py-3 group">
      <span className={`shrink-0 mt-0.5 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium tracking-wide ${config.badge}`}>
        {config.emoji}
      </span>
      <div className="flex-1">
        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-terracotta">{activity.time}</span>
        <p className="text-navy/80 text-[15px] leading-relaxed mt-0.5">{activity.description}</p>
      </div>
    </div>
  );
}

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

function BirthdayBanner() {
  return (
    <div className="my-4 p-5 rounded-xl bg-gradient-to-r from-gold/20 via-terracotta/10 to-gold/20 border border-gold/40 text-center relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        {[...Array(6)].map((_, i) => (
          <span
            key={i}
            className="birthday-sparkle absolute text-gold text-lg"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.3}s`,
            }}
          >
            ✦
          </span>
        ))}
      </div>
      <p className="font-display text-xl text-navy relative z-10">
        🎂 Happy 30th Birthday!
      </p>
      <p className="text-sm text-navy/60 mt-1 relative z-10">Tonight we celebrate in style</p>
    </div>
  );
}

function DayCard({ day, index }: { day: DayData; index: number }) {
  const isEven = index % 2 === 0;

  return (
    <div className="day-card relative">
      {/* Mobile: simple card layout */}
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

        {day.subtitle && (
          <p className="text-sm text-navy/50 italic mb-3 pl-[68px]">{day.subtitle}</p>
        )}

        <div className="ml-[68px]">
          {day.hardRule && <HardRuleCallout text={day.hardRule} />}
          {day.isBirthday && <BirthdayBanner />}
          <div className="divide-y divide-navy/5">
            {day.activities.map((a, i) => (
              <ActivityItem key={i} activity={a} />
            ))}
          </div>
        </div>
      </div>

      {/* Desktop: staggered timeline */}
      <div className="hidden md:grid md:grid-cols-[1fr_80px_1fr] items-start gap-6">
        {isEven ? (
          <>
            <div className="text-right pr-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal mb-1">{day.dayName}</p>
              <h3 className="font-display text-2xl lg:text-3xl text-navy leading-tight">{day.title}</h3>
              {day.subtitle && (
                <p className="text-sm text-navy/50 italic mt-2">{day.subtitle}</p>
              )}
              {day.hardRule && <HardRuleCallout text={day.hardRule} />}
              {day.isBirthday && <BirthdayBanner />}
              <div className="divide-y divide-navy/5 mt-3">
                {day.activities.map((a, i) => (
                  <ActivityItem key={i} activity={a} />
                ))}
              </div>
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
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal mb-1">{day.dayName}</p>
              <h3 className="font-display text-2xl lg:text-3xl text-navy leading-tight">{day.title}</h3>
              {day.subtitle && (
                <p className="text-sm text-navy/50 italic mt-2">{day.subtitle}</p>
              )}
              {day.hardRule && <HardRuleCallout text={day.hardRule} />}
              {day.isBirthday && <BirthdayBanner />}
              <div className="divide-y divide-navy/5 mt-3">
                {day.activities.map((a, i) => (
                  <ActivityItem key={i} activity={a} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-sand">
      {/* Hero */}
      <section className="hero-bg grain relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-sand/30 z-[2]" />

        {/* Decorative elements */}
        <div className="absolute top-[15%] left-[10%] w-32 h-32 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute bottom-[20%] right-[15%] w-48 h-48 rounded-full bg-teal/10 blur-3xl" />

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <p className="text-sand/60 text-sm uppercase tracking-[0.4em] mb-6 animate-fade-in">
            A family journey
          </p>
          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-sand leading-[0.9] animate-slide-up">
            Cape Town
          </h1>
          <div className="flex items-center justify-center gap-3 mt-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <div className="w-12 h-px bg-gold/50" />
            <span className="text-3xl">🇿🇦</span>
            <div className="w-12 h-px bg-gold/50" />
          </div>
          <p className="font-display text-xl sm:text-2xl text-sand/80 mt-6 italic animate-fade-in" style={{ animationDelay: "0.5s" }}>
            The Ultimate Week
          </p>
          <p className="text-sand/40 text-sm mt-8 tracking-wide animate-fade-in" style={{ animationDelay: "0.7s" }}>
            Falk + 2 sisters + aunt + uncle + cousins — 6 people, 7 days
          </p>
        </div>

        {/* Scroll indicator */}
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
            <span key={c.label} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${c.badge}`}>
              {c.emoji} {c.label}
            </span>
          ))}
        </div>
      </section>

      {/* Timeline / Days */}
      <section className="relative max-w-5xl mx-auto px-6 pb-24">
        {/* Vertical timeline line (desktop) */}
        <div className="hidden md:block timeline-line" />

        <div className="space-y-16 md:space-y-20">
          {days.map((day, i) => (
            <DayCard key={day.dayNumber} day={day} index={i} />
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
