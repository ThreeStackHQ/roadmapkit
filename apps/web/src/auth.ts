/* eslint-disable @typescript-eslint/no-explicit-any */
import NextAuth, { type NextAuthConfig, type NextAuthResult } from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { getDb, users, workspaces } from "@roadmapkit/db";
import { eq } from "drizzle-orm";

function slugify(str: string): string {
  return (
    str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "my-workspace"
  );
}

const authConfig: NextAuthConfig = {
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      const db = getDb();

      const existing = await db
        .select()
        .from(users)
        .where(eq(users.email, user.email))
        .limit(1);

      let userId: string;

      if (existing.length === 0) {
        const [created] = await db
          .insert(users)
          .values({
            email: user.email,
            name: user.name ?? null,
            image: user.image ?? null,
          })
          .returning();
        userId = created.id;

        // Auto-create workspace on first signup
        const baseSlug = slugify(user.name ?? user.email.split("@")[0]);
        let slug = baseSlug;
        let attempt = 0;
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const existing = await db
            .select()
            .from(workspaces)
            .where(eq(workspaces.slug, slug))
            .limit(1);
          if (existing.length === 0) break;
          attempt++;
          slug = `${baseSlug}-${attempt}`;
        }

        await db.insert(workspaces).values({
          name: user.name ?? "My Workspace",
          slug,
          ownerId: userId,
        });
      } else {
        userId = existing[0].id;
        // Update profile info
        if (user.name || user.image) {
          await db
            .update(users)
            .set({
              name: user.name ?? existing[0].name,
              image: user.image ?? existing[0].image,
            })
            .where(eq(users.id, userId));
        }

        // Ensure workspace exists
        const ws = await db
          .select()
          .from(workspaces)
          .where(eq(workspaces.ownerId, userId))
          .limit(1);

        if (ws.length === 0) {
          const baseSlug = slugify(user.name ?? user.email.split("@")[0]);
          let slug = baseSlug;
          let attempt = 0;
          // eslint-disable-next-line no-constant-condition
          while (true) {
            const ex = await db
              .select()
              .from(workspaces)
              .where(eq(workspaces.slug, slug))
              .limit(1);
            if (ex.length === 0) break;
            attempt++;
            slug = `${baseSlug}-${attempt}`;
          }
          await db.insert(workspaces).values({
            name: user.name ?? "My Workspace",
            slug,
            ownerId: userId,
          });
        }
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const db = getDb();
        const [dbUser] = await db
          .select()
          .from(users)
          .where(eq(users.email, user.email))
          .limit(1);
        if (dbUser) {
          token.userId = dbUser.id;
          token.email = dbUser.email;
          token.name = dbUser.name;
          token.picture = dbUser.image;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token.userId) {
        (session.user as any).id = token.userId as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
};

const nextAuth: NextAuthResult = NextAuth(authConfig);
export const { handlers, auth, signIn, signOut } = nextAuth;
