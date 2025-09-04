import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  passwords: defineTable({
    userId: v.id("users"),
    title: v.string(),
    website: v.string(),
    username: v.string(),
    encryptedPassword: v.string(),
    notes: v.optional(v.string()),
    category: v.optional(v.string()),
    lastModified: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_category", ["userId", "category"]),
  
  masterPasswords: defineTable({
    userId: v.id("users"),
    hashedMasterPassword: v.string(),
    salt: v.string(),
  })
    .index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
