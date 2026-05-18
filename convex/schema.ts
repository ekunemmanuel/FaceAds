import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ads: defineTable({
    title: v.string(),
    description: v.string(),
    imageUrl: v.string(),
    targetAgeMin: v.number(),
    targetAgeMax: v.number(),
    targetGender: v.optional(v.union(v.literal("male"), v.literal("female"))),
    targetMood: v.optional(v.string()),
    category: v.string(),
  }),
  impressions: defineTable({
    adId: v.id("ads"),
    detectedAge: v.number(),
    detectedGender: v.string(),
    detectedMood: v.string(),
    timestamp: v.number(),
  }),
});
