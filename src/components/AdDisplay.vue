<script setup lang="ts">
import { computed } from 'vue';
import { Sparkles, Info } from 'lucide-vue-next';

const props = defineProps<{
  ad: {
    title: string;
    description: string;
    imageUrl: string;
    category: string;
  } | null;
  loading: boolean;
}>();

const adCategoryLabel = computed(() => {
  if (!props.ad) return '';
  return props.ad.category.charAt(0).toUpperCase() + props.ad.category.slice(1);
});
</script>

<template>
  <div class="ad-container">
    <div v-if="loading" class="ad-skeleton">
      <div class="skeleton-image"></div>
      <div class="skeleton-content">
        <div class="skeleton-title"></div>
        <div class="skeleton-text"></div>
      </div>
    </div>
    
    <div v-else-if="ad" class="ad-card">
      <div class="ad-image-wrapper">
        <img :src="ad.imageUrl" :alt="ad.title" class="ad-image" />
        <div class="ad-badge">
          <Sparkles :size="14" />
          Recommended for you
        </div>
      </div>
      <div class="ad-content">
        <div class="ad-header">
          <span class="ad-category">{{ adCategoryLabel }}</span>
          <span class="ad-sponsored">Sponsored</span>
        </div>
        <h3 class="ad-title">{{ ad.title }}</h3>
        <p class="ad-description">{{ ad.description }}</p>
        <button class="ad-cta">Learn More</button>
      </div>
    </div>

    <div v-else class="ad-empty">
      <Info :size="32" class="empty-icon" />
      <p>Analyzing your face to find the perfect ad...</p>
    </div>
  </div>
</template>

<style scoped>
.ad-container {
  width: 100%;
  min-height: 480px;
  background: #1a1a1a;
  border-radius: 1.5rem;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: column;
}

.ad-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.ad-image-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  overflow: hidden;
}

.ad-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.ad-card:hover .ad-image {
  transform: scale(1.05);
}

.ad-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(59, 130, 246, 0.9);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 2rem;
  font-size: 0.75rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  backdrop-filter: blur(4px);
}

.ad-content {
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.ad-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.ad-category {
  color: #3b82f6;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.ad-sponsored {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.7rem;
}

.ad-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.75rem;
}

.ad-description {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9375rem;
  line-height: 1.5;
  margin-bottom: 1.5rem;
  flex: 1;
}

.ad-cta {
  width: 100%;
  padding: 0.75rem;
  background: #fff;
  color: #000;
  border: none;
  border-radius: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ad-cta:hover {
  background: #3b82f6;
  color: #fff;
  transform: translateY(-2px);
}

.ad-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
}

.empty-icon {
  margin-bottom: 1rem;
  opacity: 0.5;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 0.3; }
  50% { transform: scale(1.1); opacity: 0.5; }
  100% { transform: scale(1); opacity: 0.3; }
}

/* Skeleton Styles */
.ad-skeleton {
  flex: 1;
  padding: 1rem;
}

.skeleton-image {
  width: 100%;
  aspect-ratio: 16/9;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  margin-bottom: 1rem;
  animation: shimmer 1.5s infinite linear;
}

.skeleton-content {
  padding: 0.5rem;
}

.skeleton-title {
  width: 70%;
  height: 24px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  margin-bottom: 1rem;
  animation: shimmer 1.5s infinite linear;
}

.skeleton-text {
  width: 100%;
  height: 60px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  animation: shimmer 1.5s infinite linear;
}

@keyframes shimmer {
  0% { opacity: 0.5; }
  50% { opacity: 0.8; }
  100% { opacity: 0.5; }
}
</style>
