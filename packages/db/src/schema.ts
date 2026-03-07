import {
  pgTable,
  pgEnum,
  text,
  uuid,
  timestamp,
  boolean,
  integer,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Enums
export const statusEnum = pgEnum("item_status", [
  "planned",
  "in-progress",
  "shipped",
]);

export const planEnum = pgEnum("workspace_plan", ["free", "indie", "pro"]);

// Tables
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").unique().notNull(),
  name: text("name"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").unique().notNull(),
  ownerId: uuid("owner_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const roadmaps = pgTable(
  "roadmaps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .references(() => workspaces.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    isPublic: boolean("is_public").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqueWorkspaceSlug: uniqueIndex("roadmaps_workspace_slug_idx").on(
      t.workspaceId,
      t.slug
    ),
  })
);

export const roadmapItems = pgTable(
  "roadmap_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roadmapId: uuid("roadmap_id")
      .references(() => roadmaps.id, { onDelete: "cascade" })
      .notNull(),
    title: text("title").notNull(),
    description: text("description"),
    status: statusEnum("status").default("planned").notNull(),
    eta: text("eta"),
    order: integer("order").default(0).notNull(),
    voteCount: integer("vote_count").default(0).notNull(),
    lastDigestAt: timestamp("last_digest_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    roadmapIdx: index("roadmap_items_roadmap_idx").on(t.roadmapId),
    statusIdx: index("roadmap_items_status_idx").on(t.status),
  })
);

export const votes = pgTable(
  "votes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id")
      .references(() => roadmapItems.id, { onDelete: "cascade" })
      .notNull(),
    email: text("email").notNull(),
    token: text("token").unique().notNull(),
    verifiedAt: timestamp("verified_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    itemIdx: index("votes_item_idx").on(t.itemId),
    emailItemIdx: uniqueIndex("votes_email_item_idx").on(t.email, t.itemId),
  })
);

export const subscribers = pgTable(
  "subscribers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roadmapId: uuid("roadmap_id")
      .references(() => roadmaps.id, { onDelete: "cascade" })
      .notNull(),
    email: text("email").notNull(),
    token: text("token").unique().notNull(),
    verifiedAt: timestamp("verified_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    roadmapIdx: index("subscribers_roadmap_idx").on(t.roadmapId),
    emailRoadmapIdx: uniqueIndex("subscribers_email_roadmap_idx").on(
      t.email,
      t.roadmapId
    ),
  })
);

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id")
    .references(() => workspaces.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripePriceId: text("stripe_price_id"),
  plan: planEnum("plan").default("free").notNull(),
  status: text("status").default("active").notNull(),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  workspaces: many(workspaces),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, {
    fields: [workspaces.ownerId],
    references: [users.id],
  }),
  roadmaps: many(roadmaps),
  subscription: one(subscriptions, {
    fields: [workspaces.id],
    references: [subscriptions.workspaceId],
  }),
}));

export const roadmapsRelations = relations(roadmaps, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [roadmaps.workspaceId],
    references: [workspaces.id],
  }),
  items: many(roadmapItems),
  subscribers: many(subscribers),
}));

export const roadmapItemsRelations = relations(
  roadmapItems,
  ({ one, many }) => ({
    roadmap: one(roadmaps, {
      fields: [roadmapItems.roadmapId],
      references: [roadmaps.id],
    }),
    votes: many(votes),
  })
);

export const votesRelations = relations(votes, ({ one }) => ({
  item: one(roadmapItems, {
    fields: [votes.itemId],
    references: [roadmapItems.id],
  }),
}));

export const subscribersRelations = relations(subscribers, ({ one }) => ({
  roadmap: one(roadmaps, {
    fields: [subscribers.roadmapId],
    references: [roadmaps.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [subscriptions.workspaceId],
    references: [workspaces.id],
  }),
}));

// TypeScript types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Workspace = typeof workspaces.$inferSelect;
export type NewWorkspace = typeof workspaces.$inferInsert;
export type Roadmap = typeof roadmaps.$inferSelect;
export type NewRoadmap = typeof roadmaps.$inferInsert;
export type RoadmapItem = typeof roadmapItems.$inferSelect;
export type NewRoadmapItem = typeof roadmapItems.$inferInsert;
export type Vote = typeof votes.$inferSelect;
export type NewVote = typeof votes.$inferInsert;
export type Subscriber = typeof subscribers.$inferSelect;
export type NewSubscriber = typeof subscribers.$inferInsert;
export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;
