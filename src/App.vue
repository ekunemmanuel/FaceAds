<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useConvexQuery, useConvexMutation } from 'convex-vue';
import { api } from '../convex/_generated/api';
import WebcamFeed from './components/WebcamFeed.vue';
import AdDisplay from './components/AdDisplay.vue';
import { LayoutDashboard, Camera, UserSquare2, Sparkles } from 'lucide-vue-next';

const currentAttributes = ref<{ age: number; gender: 'male' | 'female'; mood: string } | null>(null);
const lastDetectedAge = ref<number | null>(null);
const lastDetectedGender = ref<'male' | 'female' | null>(null);
const lastDetectedMood = ref<string | null>(null);

// Memoized params to avoid flickering
const queryParams = computed(() => ({
  age: lastDetectedAge.value ?? 25,
  gender: lastDetectedGender.value ?? undefined,
  mood: lastDetectedMood.value ?? undefined
}));

const { data: currentAd, isPending } = useConvexQuery(api.ads.getAd, queryParams);
const { mutate: seedAds } = useConvexMutation(api.ads.seedAds);
const { mutate: logImpression } = useConvexMutation(api.ads.logImpression);

const handleAttributes = (attrs: any) => {
  if (!attrs) {
    currentAttributes.value = null;
    return;
  }

  currentAttributes.value = attrs;

  // Throttle updates to avoid constant flashing
  const safeAge = attrs.age ?? 0;
  const safeGender = attrs.gender ?? 'male';
  const safeMood = attrs.mood ?? 'neutral';

  const ageChanged = !lastDetectedAge.value || Math.abs(safeAge - lastDetectedAge.value) > 4;
  const genderChanged = safeGender !== lastDetectedGender.value;
  const moodChanged = safeMood !== lastDetectedMood.value;

  if (ageChanged || genderChanged || moodChanged) {
    lastDetectedAge.value = safeAge;
    lastDetectedGender.value = safeGender;
    lastDetectedMood.value = safeMood;

    // Log impression in background if ad is loaded
    if (currentAd.value) {
      logImpression({
        adId: currentAd.value._id,
        detectedAge: safeAge,
        detectedGender: safeGender,
        detectedMood: safeMood
      });
    }
  }
};

// Seed ads on mount
onMounted(() => {
  seedAds({});
});
</script>

<template>
  <div class="app-wrapper">
    <header class="app-header">
      <div class="logo">
        <div class="logo-icon">
          <Sparkles :size="20" />
        </div>
        <h1>FaceAds<span>AI</span></h1>
      </div>
      <nav class="app-nav">
        <div class="nav-item active">
          <LayoutDashboard :size="18" /> Dashboard
        </div>
        <div class="nav-item">
          <Camera :size="18" /> Monitor
        </div>
      </nav>
      <div class="user-profile">
        <UserSquare2 :size="24" />
      </div>
    </header>

    <main class="app-main">
      <div class="main-content">
        <div class="section-title">
          <h2>Real-time Analysis</h2>
          <p>Analyzing facial data for targeted delivery</p>
        </div>

        <div class="dashboard-grid">
          <div class="grid-card webcam-card">
            <div class="card-header">
              <Camera :size="14" />
              <span>Live Sensor Feed</span>
            </div>
            <WebcamFeed @attributes-detected="handleAttributes" />
          </div>

          <div class="grid-card ad-card">
            <div class="card-header">
              <Sparkles :size="14" />
              <span>Targeted Content</span>
            </div>
            <AdDisplay :ad="currentAd ?? null" :loading="isPending" />
          </div>

          <div class="grid-card stats-card">
            <div class="card-header">
              <Sparkles :size="14" />
              <span>Live Analytics</span>
            </div>
            <div class="slim-stats">
              <div class="stat-group">
                <span class="stat-label">Age</span>
                <span class="stat-value">{{ currentAttributes?.age || '--' }}</span>
              </div>
              <div class="stat-group">
                <span class="stat-label">Gender</span>
                <span class="stat-value capitalize">{{ currentAttributes?.gender || '--' }}</span>
              </div>
              <div class="stat-group">
                <span class="stat-label">Mood</span>
                <span class="stat-value capitalize">{{ currentAttributes?.mood || '--' }}</span>
              </div>

              <div class="detection-status" :class="{ active: currentAttributes }">
                <div class="status-indicator"></div>
                {{ currentAttributes ? 'Targeting Active' : 'Scanning...' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <footer class="app-footer">
      <p>&copy; 2026 FaceAds Prototype • experimental facial analytics</p>
    </footer>
  </div>
</template>

<style>
:root {
  --bg-dark: #0a0a0a;
  --bg-card: #141414;
  --accent: #3b82f6;
  --text-primary: #ffffff;
  --text-secondary: rgba(255, 255, 255, 0.6);
  --border: rgba(255, 255, 255, 0.08);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background-color: var(--bg-dark);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
}

.capitalize {
  text-transform: capitalize;
}

.app-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
  background: rgba(10, 10, 10, 0.8);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-icon {
  width: 32px;
  height: 32px;
  background: var(--accent);
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.logo h1 {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.logo h1 span {
  color: var(--accent);
}

.app-nav {
  display: flex;
  gap: 2rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.2s;
}

.nav-item.active {
  color: var(--text-primary);
}

.app-main {
  flex: 1;
  padding: 3rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.section-title {
  margin-bottom: 2.5rem;
}

.section-title h2 {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.section-title p {
  color: var(--text-secondary);
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1.4fr 1.2fr 0.6fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
  align-items: start;
}

@media (max-width: 900px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

.grid-card {
  background: var(--bg-card);
  border-radius: 1.5rem;
  border: 1px solid var(--border);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.card-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.slim-stats {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  height: 100%;
}

.stat-group {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.65rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-primary);
}

.detection-status {
  margin-top: auto;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.detection-status.active .status-indicator {
  background: #10b981;
  box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
}

.status-indicator {
  width: 8px;
  height: 8px;
  background: #6b7280;
  border-radius: 50%;
  transition: all 0.3s;
}

.app-footer {
  padding: 2rem;
  text-align: center;
  border-top: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 0.8125rem;
}
</style>
