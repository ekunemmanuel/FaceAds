<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useFaceDetection } from '../composables/useFaceDetection';

const videoRef = ref<HTMLVideoElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const { loadModels, detect, detectedAttributes, isModelLoaded, detectionResult } = useFaceDetection();

const emit = defineEmits(['attributes-detected']);

let animationFrameId: number;

const startWebcam = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    if (videoRef.value) {
      videoRef.value.srcObject = stream;
    }
  } catch (err) {
    console.error('Error accessing webcam:', err);
  }
};

const smoothedBox = ref({ x: 0, y: 0, width: 0, height: 0 });
const isFirstDetection = ref(true);

const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;

const drawDetection = () => {
  if (!canvasRef.value || !videoRef.value) return;

  const canvas = canvasRef.value;
  const video = videoRef.value;
  const context = canvas.getContext('2d');
  if (!context) return;

  // Match canvas dimensions to video
  if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);

  if (!detectionResult.value) {
    isFirstDetection.value = true;
    return;
  }

  const { x, y, width, height } = detectionResult.value.relativeBox;

  if (isFirstDetection.value) {
    smoothedBox.value = { x, y, width, height };
    isFirstDetection.value = false;
  } else {
    // Smoother lerp factor
    const factor = 0.2;
    smoothedBox.value.x = lerp(smoothedBox.value.x, x, factor);
    smoothedBox.value.y = lerp(smoothedBox.value.y, y, factor);
    smoothedBox.value.width = lerp(smoothedBox.value.width, width, factor);
    smoothedBox.value.height = lerp(smoothedBox.value.height, height, factor);
  }

  const box = smoothedBox.value;

  // Draw bounding box
  context.strokeStyle = '#3b82f6';
  context.lineWidth = 4;
  context.strokeRect(
    box.x * canvas.width,
    box.y * canvas.height,
    box.width * canvas.width,
    box.height * canvas.height
  );

  // Draw corners for aesthetic
  context.fillStyle = '#3b82f6';
  const cornerSize = 10;
  // Top-left
  context.fillRect(box.x * canvas.width, box.y * canvas.height, cornerSize, cornerSize);
  // Top-right
  context.fillRect((box.x + box.width) * canvas.width - cornerSize, box.y * canvas.height, cornerSize, cornerSize);
  // Bottom-left
  context.fillRect(box.x * canvas.width, (box.y + box.height) * canvas.height - cornerSize, cornerSize, cornerSize);
  // Bottom-right
  context.fillRect((box.x + box.width) * canvas.width - cornerSize, (box.y + box.height) * canvas.height - cornerSize, cornerSize, cornerSize);
};

const renderLoop = () => {
  drawDetection();
  animationFrameId = requestAnimationFrame(renderLoop);
};

const detectionLoop = async () => {
  if (videoRef.value && videoRef.value.readyState >= 2) {
    if (!isModelLoaded.value) {
      console.log('[WebcamFeed] Waiting for models to load...');
    } else {
      await detect(videoRef.value);
      if (detectedAttributes.value) {
        console.log('[WebcamFeed] Face detected:', detectedAttributes.value.mood);
      }
      emit('attributes-detected', detectedAttributes.value);
    }
  } else if (videoRef.value) {
    console.log('[WebcamFeed] Video state:', videoRef.value.readyState);
  }
  // Run detection as fast as possible, but don't block the UI
  setTimeout(detectionLoop, 100);
};

onMounted(async () => {
  console.log('[WebcamFeed] Component mounted');
  await loadModels();
  console.log('[WebcamFeed] Models loaded successfully');
  await startWebcam();
  console.log('[WebcamFeed] Webcam started');
  renderLoop();
  detectionLoop();
});

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  if (videoRef.value && videoRef.value.srcObject) {
    const stream = videoRef.value.srcObject as MediaStream;
    stream.getTracks().forEach(track => track.stop());
  }
});
</script>

<template>
  <div class="webcam-container">
    <div v-if="!isModelLoaded" class="loading-overlay">
      <div class="spinner"></div>
      <p>Loading AI Models...</p>
    </div>
    <video ref="videoRef" autoplay muted playsinline class="webcam-video"></video>
    <canvas ref="canvasRef" class="detection-canvas"></canvas>
  </div>
</template>

<style scoped>
.webcam-container {
  position: relative;
  width: 100%;
  max-width: 640px;
  aspect-ratio: 4/3;
  margin: 0 auto;
  border-radius: 1rem;
  overflow: hidden;
  background: #000;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.webcam-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detection-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 5;
}

.loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  z-index: 10;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-left-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
