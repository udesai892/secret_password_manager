import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all passwords for the authenticated user
export const getPasswords = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    let passwordsQuery = ctx.db
      .query("passwords")
      .withIndex("by_user", (q) => q.eq("userId", userId));

    if (args.category) {
      passwordsQuery = ctx.db
        .query("passwords")
        .withIndex("by_user_and_category", (q) => 
          q.eq("userId", userId).eq("category", args.category)
        );
    }

    const passwords = await passwordsQuery.collect();
    
    // Return passwords without the encrypted data for security
    return passwords.map(password => ({
      _id: password._id,
      title: password.title,
      website: password.website,
      username: password.username,
      notes: password.notes,
      category: password.category,
      lastModified: password.lastModified,
    }));
  },
});

// Get a specific password (returns encrypted password for decryption on client)
export const getPassword = query({
  args: { passwordId: v.id("passwords") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const password = await ctx.db.get(args.passwordId);
    if (!password || password.userId !== userId) {
      throw new Error("Password not found or access denied");
    }

    return password;
  },
});

// Add a new password
export const addPassword = mutation({
  args: {
    title: v.string(),
    website: v.string(),
    username: v.string(),
    encryptedPassword: v.string(),
    notes: v.optional(v.string()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    return await ctx.db.insert("passwords", {
      userId,
      title: args.title,
      website: args.website,
      username: args.username,
      encryptedPassword: args.encryptedPassword,
      notes: args.notes,
      category: args.category,
      lastModified: Date.now(),
    });
  },
});

// Update an existing password
export const updatePassword = mutation({
  args: {
    passwordId: v.id("passwords"),
    title: v.string(),
    website: v.string(),
    username: v.string(),
    encryptedPassword: v.string(),
    notes: v.optional(v.string()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const password = await ctx.db.get(args.passwordId);
    if (!password || password.userId !== userId) {
      throw new Error("Password not found or access denied");
    }

    await ctx.db.patch(args.passwordId, {
      title: args.title,
      website: args.website,
      username: args.username,
      encryptedPassword: args.encryptedPassword,
      notes: args.notes,
      category: args.category,
      lastModified: Date.now(),
    });
  },
});

// Delete a password
export const deletePassword = mutation({
  args: { passwordId: v.id("passwords") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const password = await ctx.db.get(args.passwordId);
    if (!password || password.userId !== userId) {
      throw new Error("Password not found or access denied");
    }

    await ctx.db.delete(args.passwordId);
  },
});

// Check if user has a master password set
export const hasMasterPassword = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return false;
    }

    const masterPassword = await ctx.db
      .query("masterPasswords")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    return !!masterPassword;
  },
});

// Set master password
export const setMasterPassword = mutation({
  args: {
    hashedMasterPassword: v.string(),
    salt: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Check if master password already exists
    const existing = await ctx.db
      .query("masterPasswords")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      // Update existing master password
      await ctx.db.patch(existing._id, {
        hashedMasterPassword: args.hashedMasterPassword,
        salt: args.salt,
      });
    } else {
      // Create new master password
      await ctx.db.insert("masterPasswords", {
        userId,
        hashedMasterPassword: args.hashedMasterPassword,
        salt: args.salt,
      });
    }
  },
});

// Verify master password
export const verifyMasterPassword = query({
  args: { hashedMasterPassword: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const masterPassword = await ctx.db
      .query("masterPasswords")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!masterPassword) {
      return { valid: false, salt: null };
    }

    return {
      valid: masterPassword.hashedMasterPassword === args.hashedMasterPassword,
      salt: masterPassword.salt,
    };
  },
});

// Get salt for master password
export const getMasterPasswordSalt = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const masterPassword = await ctx.db
      .query("masterPasswords")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    return masterPassword?.salt || null;
  },
});
