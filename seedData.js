import { createClient } from '@supabase/supabase-js';
import { faker } from '@faker-js/faker';
import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Setup env and paths
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
// We highly recommend using the Service Role Key to bypass RLS during seeding.
const SUPABASE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("❌ Missing VITE_SUPABASE_URL or Key in .env");
  process.exit(1);
}

if (SUPABASE_KEY === process.env.VITE_SUPABASE_ANON_KEY) {
  console.warn("⚠️ WARNING: Using ANON_KEY for seeding. If you have Row Level Security (RLS) enabled, inserts (like profiles) will fail. Please add VITE_SUPABASE_SERVICE_ROLE_KEY to your .env file or temporarily disable RLS.");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const NUM_PROJECTS = 200;
const NUM_LEADS = 200;
const NUM_CHAT_SESSIONS = 150; // Will generate 2 messages (user + AI) per session = 300 messages
const NUM_USERS = 20;

// Utility: Weighted random choice
function weightedRandom(options) {
  const i = Math.random();
  let sum = 0;
  for (const option of options) {
    sum += option.weight;
    if (i <= sum) return option.value;
  }
}

// Utility: Realistic Timestamp
function generateTimestamp() {
  const distribution = weightedRandom([
    { value: 'recent', weight: 0.6 }, // 60% in last 30 days
    { value: 'history', weight: 0.4 } // 40% in last 12 months
  ]);
  
  if (distribution === 'recent') {
    return faker.date.recent({ days: 30 });
  } else {
    return faker.date.past({ years: 1 });
  }
}

// Utility: Batch insert with error handling
async function batchInsert(tableName, data, batchSize = 100) {
  console.log(`📦 Seeding ${data.length} records into ${tableName}...`);
  let successCount = 0;

  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    const { error } = await supabase.from(tableName).insert(batch);
    
    if (error) {
      console.error(`❌ Error inserting batch into ${tableName}:`, error.message);
      // Try to continue with next batch
    } else {
      successCount += batch.length;
      console.log(`   ...inserted ${successCount}/${data.length}`);
    }
  }
  console.log(`✅ Finished ${tableName}. Success: ${successCount}/${data.length}\n`);
}

async function seedProfilesAndSettings() {
  const profiles = [];
  const settings = [];
  const roles = ['Executive', 'Analyst', 'Operations Manager', 'AI Administrator'];

  for (let i = 0; i < NUM_USERS; i++) {
    const id = faker.string.uuid();
    profiles.push({
      id,
      full_name: faker.person.fullName(),
      role: faker.helpers.arrayElement(roles),
      avatar_url: faker.image.avatar(),
      created_at: generateTimestamp()
    });

    settings.push({
      id,
      theme: faker.helpers.arrayElement(['light', 'dark', 'system']),
      accent_color: faker.helpers.arrayElement(['#6366F1', '#22C55E', '#F59E0B', '#EF4444']),
      notifications_enabled: faker.datatype.boolean(0.8),
      created_at: generateTimestamp()
    });
  }

  await batchInsert('profiles', profiles);
  await batchInsert('settings', settings);
}

async function seedProjects() {
  const projects = [];
  
  for (let i = 0; i < NUM_PROJECTS; i++) {
    const riskLevel = weightedRandom([
      { value: 'High', weight: 0.2 },
      { value: 'Medium', weight: 0.5 },
      { value: 'Low', weight: 0.3 }
    ]);

    let delay = 0;
    if (riskLevel === 'High') delay = faker.number.int({ min: 10, max: 45 });
    else if (riskLevel === 'Medium') delay = faker.number.int({ min: 0, max: 14 });

    projects.push({
      id: faker.string.uuid(),
      name: `Project ${faker.company.catchPhraseAdjective()} ${faker.company.buzzNoun()}`,
      progress: faker.number.int({ min: 0, max: 100 }),
      budget: faker.number.int({ min: 10000, max: 5000000 }),
      risk_level: riskLevel,
      delivery_delay_days: delay,
      created_at: generateTimestamp()
    });
  }

  await batchInsert('projects', projects);
}

async function seedLeads() {
  const leads = [];

  for (let i = 0; i < NUM_LEADS; i++) {
    const status = weightedRandom([
      { value: 'Hot', weight: 0.2 },
      { value: 'Warm', weight: 0.5 },
      { value: 'Cold', weight: 0.3 }
    ]);

    leads.push({
      id: faker.string.uuid(),
      company_name: faker.company.name(),
      contact_name: faker.person.fullName(),
      contact_email: faker.internet.email(),
      lead_score: faker.number.int({ min: 10, max: 99 }),
      estimated_value: faker.number.int({ min: 5000, max: 250000 }),
      status: status,
      created_at: generateTimestamp()
    });
  }

  await batchInsert('leads', leads);
}

async function seedChatMessages() {
  const messages = [];
  const aiPrompts = [
    "Show high risk projects",
    "Generate executive summary",
    "Analyze operational bottlenecks",
    "Predict revenue trends",
    "Show overloaded teams",
    "What is our lead conversion status?",
    "Identify supply chain risks",
    "Compare Q3 vs Q4 performance"
  ];

  const aiResponses = [
    "Based on real-time data, I have identified 3 high-risk projects. The primary bottleneck is resource allocation in engineering.",
    "Executive summary generated. Revenue is up 14.5% month-over-month, but Project Delta is currently delayed by 15 days.",
    "Operational bottlenecks detected in the QA pipeline. I recommend shifting 2 additional engineers to clear the backlog.",
    "Predicting a 12% revenue increase next quarter based on current lead velocity and conversion rates of 'Hot' leads.",
    "Team Alpha is currently operating at 115% capacity. Suggesting workload redistribution to Team Beta.",
    "We currently have 45 Hot leads. Conversion rate has improved by 4% since last week.",
    "Supply chain risks are elevated due to vendor delays in the APAC region. I've drafted an alternative supplier list.",
    "Q4 is outperforming Q3 by 8% in gross margin, largely driven by enterprise upsells."
  ];

  for (let i = 0; i < NUM_CHAT_SESSIONS; i++) {
    const sessionId = faker.string.uuid();
    const sessionTime = generateTimestamp();
    const promptIdx = faker.number.int({ min: 0, max: aiPrompts.length - 1 });

    // User message
    messages.push({
      id: faker.string.uuid(),
      session_id: sessionId,
      role: 'user',
      content: aiPrompts[promptIdx],
      timestamp: sessionTime
    });

    // AI response (slightly after user message)
    const aiTime = new Date(sessionTime.getTime() + faker.number.int({ min: 2000, max: 15000 }));
    messages.push({
      id: faker.string.uuid(),
      session_id: sessionId,
      role: 'assistant',
      content: aiResponses[promptIdx],
      timestamp: aiTime
    });
  }

  // Sort chronologically for realistic inserts
  messages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

  await batchInsert('chat_messages', messages);
}

async function runSeed() {
  console.log("🚀 Starting ExecAI Database Seeding...\n");
  
  await seedProfilesAndSettings();
  await seedProjects();
  await seedLeads();
  await seedChatMessages();

  console.log("🎉 Seeding Complete! The database is now populated with realistic enterprise data.");
}

runSeed().catch(err => {
  console.error("💥 Unhandled Error:", err);
  process.exit(1);
});
