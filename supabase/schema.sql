-- Cape Town Itinerary Schema
-- Run this in your Supabase SQL editor

CREATE TABLE IF NOT EXISTS days (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  day_number int NOT NULL,
  day_name text NOT NULL,
  title text NOT NULL,
  subtitle text,
  hard_rule text,
  is_birthday boolean DEFAULT false,
  highlight text,
  position int NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activities (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  day_id uuid NOT NULL REFERENCES days(id) ON DELETE CASCADE,
  time_label text NOT NULL,
  description text NOT NULL,
  type text NOT NULL CHECK (type IN ('food', 'nature', 'culture', 'adventure')),
  position int NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE days ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public read days" ON days FOR SELECT USING (true);
CREATE POLICY "Public read activities" ON activities FOR SELECT USING (true);

-- Service role has full access (API routes use service key)
CREATE POLICY "Service insert days" ON days FOR INSERT WITH CHECK (true);
CREATE POLICY "Service update days" ON days FOR UPDATE USING (true);
CREATE POLICY "Service delete days" ON days FOR DELETE USING (true);
CREATE POLICY "Service insert activities" ON activities FOR INSERT WITH CHECK (true);
CREATE POLICY "Service update activities" ON activities FOR UPDATE USING (true);
CREATE POLICY "Service delete activities" ON activities FOR DELETE USING (true);

-- Seed data
INSERT INTO days (id, day_number, day_name, title, subtitle, hard_rule, is_birthday, highlight, position) VALUES
  ('d1000000-0000-0000-0000-000000000001', 1, 'Saturday', 'Arrival & Easy Start', 'Touch down, breathe in the Atlantic air', NULL, false, NULL, 1),
  ('d1000000-0000-0000-0000-000000000002', 2, 'Sunday', 'Cape Peninsula Loop', 'The "wow" day — penguins, cliffs, and golden hour', NULL, false, NULL, 2),
  ('d1000000-0000-0000-0000-000000000003', 3, 'Monday', 'Table Mountain + City', 'The iconic ascent, botanical wonder, and colourful streets', 'If cloud-free, GO. If not, swap with Tuesday.', false, NULL, 3),
  ('d1000000-0000-0000-0000-000000000004', 4, 'Tuesday', 'Lion''s Head Sunrise + Chill', 'Golden hour hike, then pure relaxation', NULL, true, '🎂 Happy 30th! Tonight we celebrate in style.', 4),
  ('d1000000-0000-0000-0000-000000000005', 5, 'Wednesday', 'Franschhoek Wine Day', 'Rolling vineyards, world-class wine, long lunch', NULL, false, NULL, 5),
  ('d1000000-0000-0000-0000-000000000006', 6, 'Thursday', 'Langebaan + Strandloper', 'Turquoise lagoon and barefoot beach braai', NULL, false, NULL, 6),
  ('d1000000-0000-0000-0000-000000000007', 7, 'Friday', 'Departure', 'One last espresso, one last view', NULL, false, NULL, 7);

INSERT INTO activities (day_id, time_label, description, type, position) VALUES
  -- Day 1
  ('d1000000-0000-0000-0000-000000000001', 'Arrival', 'Arrive + settle in', 'adventure', 1),
  ('d1000000-0000-0000-0000-000000000001', 'Lunch', 'Oranjezicht City Farm Market — outdoor food stalls, ocean views', 'food', 2),
  ('d1000000-0000-0000-0000-000000000001', 'Afternoon', 'Sea Point Promenade or V&A Waterfront', 'adventure', 3),
  ('d1000000-0000-0000-0000-000000000001', 'Dinner', 'Casual — keep it low-key', 'food', 4),
  -- Day 2
  ('d1000000-0000-0000-0000-000000000002', 'Morning', 'Muizenberg → Kalk Bay (Olympia Bakery) → Boulders Beach (penguins 🐧)', 'nature', 1),
  ('d1000000-0000-0000-0000-000000000002', 'Lunch', 'Two Oceans Restaurant at Cape Point, or fish & chips in Simon''s Town', 'food', 2),
  ('d1000000-0000-0000-0000-000000000002', 'Afternoon', 'Cape of Good Hope → Cape Point → Chapman''s Peak (afternoon light!)', 'nature', 3),
  ('d1000000-0000-0000-0000-000000000002', 'Sunset', 'Camps Bay drinks with the Twelve Apostles glowing', 'food', 4),
  -- Day 3
  ('d1000000-0000-0000-0000-000000000003', 'Morning', 'Table Mountain cableway — the top of the world', 'nature', 1),
  ('d1000000-0000-0000-0000-000000000003', 'Lunch', 'Kirstenbosch Tea Room', 'food', 2),
  ('d1000000-0000-0000-0000-000000000003', 'Afternoon', 'Kirstenbosch Gardens + Boomslang walkway → Bo-Kaap', 'culture', 3),
  ('d1000000-0000-0000-0000-000000000003', 'Dinner', 'Kloof Street House — Victorian elegance meets Cape cuisine', 'food', 4),
  -- Day 4
  ('d1000000-0000-0000-0000-000000000004', 'Early AM', 'Lion''s Head sunrise hike (split group — hikers vs sleep-in)', 'adventure', 1),
  ('d1000000-0000-0000-0000-000000000004', 'Breakfast', 'Jarryds or Clarkes, Sea Point', 'food', 2),
  ('d1000000-0000-0000-0000-000000000004', 'Afternoon', 'Clifton Beach — turquoise water, white sand, no worries', 'adventure', 3),
  ('d1000000-0000-0000-0000-000000000004', 'Evening', '🎂 Sister''s 30th — Beau Constantia OR The Pot Luck Club', 'food', 4),
  -- Day 5
  ('d1000000-0000-0000-0000-000000000005', 'Morning', 'Franschhoek Wine Tram — Pink or Blue line, 3–4 estates', 'culture', 1),
  ('d1000000-0000-0000-0000-000000000005', 'Lunch', 'Haute Cabrière or Rickety Bridge', 'food', 2),
  ('d1000000-0000-0000-0000-000000000005', 'Afternoon', 'Browse the village → private driver back', 'culture', 3),
  ('d1000000-0000-0000-0000-000000000005', 'Dinner', 'Light / skip — you''ve earned it', 'food', 4),
  -- Day 6
  ('d1000000-0000-0000-0000-000000000006', 'Day Trip', 'West Coast National Park — turquoise lagoon', 'nature', 1),
  ('d1000000-0000-0000-0000-000000000006', 'Lunch–Dinner', 'Die Strandloper — barefoot beach braai, 10-course seafood feast', 'food', 2),
  ('d1000000-0000-0000-0000-000000000006', 'Evening', 'Gelato only — nothing else needed', 'food', 3),
  -- Day 7
  ('d1000000-0000-0000-0000-000000000007', 'Morning', 'Relaxed breakfast → shopping → airport', 'adventure', 1);
