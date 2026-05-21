-- ExecAI Schema Migrations
-- Run this in your Supabase SQL Editor

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. activity_logs
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    severity TEXT,
    source TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ai_insights
CREATE TABLE ai_insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    insight_title TEXT NOT NULL,
    recommendation TEXT,
    risk_level TEXT,
    confidence_score NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'unread',
    priority TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. reports
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    summary TEXT,
    generated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Create Policies (Read access for authenticated users)
CREATE POLICY "Allow authenticated read on activity_logs" ON activity_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on ai_insights" ON ai_insights FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on notifications" ON notifications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on reports" ON reports FOR SELECT TO authenticated USING (true);

-- Optional: Allow inserts for authenticated users
CREATE POLICY "Allow authenticated insert on activity_logs" ON activity_logs FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated insert on ai_insights" ON ai_insights FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated insert on notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated insert on reports" ON reports FOR INSERT TO authenticated WITH CHECK (true);
