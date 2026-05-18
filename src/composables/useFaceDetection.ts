import { ref } from "vue";
import * as faceapi from "face-api.js";

export interface DetectedAttributes {
  age: number;
  gender: "male" | "female";
  mood: string;
}

export function useFaceDetection() {
  const isModelLoaded = ref(false);
  const detectedAttributes = ref<DetectedAttributes | null>(null);
  const isDetecting = ref(false);
  const detectionResult = ref<faceapi.FaceDetection | null>(null);
  const lastDetectionTime = ref<number>(0);
  const GRACE_PERIOD = 800; // ms to keep last detection

  // Buffer for stabilization
  const ageBuffer: number[] = [];
  const genderBuffer: string[] = [];
  const moodBuffer: string[] = [];
  const BUFFER_SIZE = 15; // Smooth over ~15 detections

  const getMostFrequent = (arr: string[]) => {
    if (arr.length === 0) return null;
    const counts = arr.reduce(
      (acc, val) => {
        acc[val] = (acc[val] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    return Object.entries(counts).reduce((a, b) => (a[1] > b[1] ? a : b))[0];
  };

  const loadModels = async () => {
    try {
      const MODEL_URL = "/models";
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
      ]);
      isModelLoaded.value = true;
    } catch (error) {
      console.error("Error loading face-api models:", error);
    }
  };

  const detect = async (videoElement: HTMLVideoElement) => {
    if (!isModelLoaded.value || isDetecting.value) return;

    isDetecting.value = true;
    try {
      const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.3 });
      const detections = await faceapi
        .detectSingleFace(videoElement, options)
        .withFaceLandmarks()
        .withFaceExpressions()
        .withAgeAndGender();

      if (detections) {
        detectionResult.value = detections.detection;
        lastDetectionTime.value = Date.now();

        // Find categorical mood
        const expressions = detections.expressions;
        const currentMood = Object.entries(expressions).reduce((a, b) =>
          a[1] > b[1] ? a : b,
        )[0];

        // Update buffers
        ageBuffer.push(detections.age);
        genderBuffer.push(detections.gender);
        moodBuffer.push(currentMood);

        if (ageBuffer.length > BUFFER_SIZE) ageBuffer.shift();
        if (genderBuffer.length > BUFFER_SIZE) genderBuffer.shift();
        if (moodBuffer.length > BUFFER_SIZE) moodBuffer.shift();

        // Calculate stabilized values
        const avgAge = ageBuffer.reduce((a, b) => a + b, 0) / ageBuffer.length;
        const stableGender = getMostFrequent(genderBuffer) as "male" | "female";
        const stableMood = getMostFrequent(moodBuffer) || currentMood;

        detectedAttributes.value = {
          age: Math.round(avgAge),
          gender: stableGender,
          mood: stableMood,
        };
      } else {
        // If within grace period, do nothing (keep last result)
        if (Date.now() - lastDetectionTime.value > GRACE_PERIOD) {
          if (detectionResult.value) {
            console.log("[useFaceDetection] Detection lost...");
          }
          detectedAttributes.value = null;
          detectionResult.value = null;
          ageBuffer.length = 0;
          genderBuffer.length = 0;
          moodBuffer.length = 0;
        }
      }
    } catch (error) {
      console.error("[useFaceDetection] Detection error:", error);
    } finally {
      isDetecting.value = false;
    }
  };

  return {
    isModelLoaded,
    detectedAttributes,
    detectionResult,
    isDetecting,
    loadModels,
    detect,
  };
}
