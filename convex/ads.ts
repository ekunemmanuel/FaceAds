import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getAd = query({
  args: {
    age: v.number(),
    gender: v.optional(v.union(v.literal("male"), v.literal("female"))),
    mood: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const allAds = await ctx.db.query("ads").collect();

    // Weighted selection logic
    const scoredAds = allAds.map((ad) => {
      let score = 0;

      // Age match (primary)
      if (args.age >= ad.targetAgeMin && args.age <= ad.targetAgeMax) {
        score += 10;
      } else if (
        Math.abs(args.age - (ad.targetAgeMin + ad.targetAgeMax) / 2) < 10
      ) {
        score += 5;
      }

      // Gender match
      if (ad.targetGender && args.gender === ad.targetGender) {
        score += 8;
      }

      // Mood match
      if (ad.targetMood && args.mood === ad.targetMood) {
        score += 12; // High weight for mood
      }

      return { ad, score };
    });

    // Sort by score descending
    scoredAds.sort((a, b) => b.score - a.score);

    const topAds = scoredAds.filter((item) => item.score > 0);

    if (topAds.length === 0) {
      return allAds[Math.floor(Math.random() * allAds.length)];
    }

    // Pick from the best matches
    const bestScore = topAds[0].score;
    const candidates = topAds.filter((item) => item.score >= bestScore - 2);

    return candidates[Math.floor(Math.random() * candidates.length)].ad;
  },
});

export const seedAds = mutation({
  args: {},
  handler: async (ctx) => {
    const existingAds = await ctx.db.query("ads").collect();
    for (const ad of existingAds) {
      await ctx.db.delete(ad._id);
    }

    const sampleAds = [
      {
        title: "Energizing Sports Drink",
        description:
          "Feel the rush with our new electrolyte formula. Perfect for active lifestyles.",
        imageUrl:
          "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=800",
        targetAgeMin: 18,
        targetAgeMax: 35,
        targetGender: "male",
        targetMood: "happy",
        category: "wellness",
      },
      {
        title: "Peaceful Meditation App",
        description:
          "Find your calm in the chaos. Guided sessions for a stressed mind.",
        imageUrl:
          "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800",
        targetAgeMin: 20,
        targetAgeMax: 60,
        targetMood: "sad",
        category: "health",
      },
      {
        title: "High-Performance Workstations",
        description: "Level up your productivity with the new Pro series.",
        imageUrl:
          "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=800",
        targetAgeMin: 22,
        targetAgeMax: 45,
        targetMood: "neutral",
        category: "tech",
      },
      {
        title: "Gourmet Comfort Food",
        description:
          "You look like you need a treat. Order now for home delivery.",
        imageUrl:
          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800",
        targetAgeMin: 18,
        targetAgeMax: 70,
        targetMood: "angry",
        category: "food",
      },
      {
        title: "Next-Gen Coffee Roasters",
        description:
          "The perfect brew for those who take their morning seriously.",
        imageUrl:
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800",
        targetAgeMin: 20,
        targetAgeMax: 50,
        targetMood: "neutral",
        category: "food",
      },
      {
        title: "Smart Home Security",
        description:
          "Protect what matters most. AI-powered surveillance for your peace of mind.",
        imageUrl:
          "https://images.unsplash.com/photo-1558002038-1037906d853b?auto=format&fit=crop&q=80&w=800",
        targetAgeMin: 25,
        targetAgeMax: 65,
        targetMood: "fearful",
        category: "tech",
      },
      {
        title: "Premium noise-canceling headphones",
        description: "Tune out the noise. Your portable sanctuary awaits.",
        imageUrl:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800",
        targetAgeMin: 18,
        targetAgeMax: 45,
        targetMood: "surprised",
        category: "tech",
      },
      {
        title: "Epic Fantasy RPG",
        description:
          "Forge your destiny in a world of magic and legends. Play free now.",
        imageUrl:
          "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800",
        targetAgeMin: 12,
        targetAgeMax: 25,
        category: "gaming",
      },
    ];

    for (const ad of sampleAds) {
      await ctx.db.insert("ads", ad as any);
    }
  },
});

export const logImpression = mutation({
  args: {
    adId: v.id("ads"),
    detectedAge: v.number(),
    detectedGender: v.string(),
    detectedMood: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("impressions", {
      ...args,
      timestamp: Date.now(),
    });
  },
});
