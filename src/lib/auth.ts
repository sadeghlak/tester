import { compare } from "bcryptjs";
import { SystemRole } from "@prisma/client";
import type { ProjectMembership, ProjectRole } from "@prisma/client";
import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";

const credentialsSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsedCredentials = credentialsSchema.safeParse(rawCredentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: {
            username: parsedCredentials.data.username,
          },
        });

        if (!user) {
          return null;
        }

        const isPasswordValid = await compare(
          parsedCredentials.data.password,
          user.passwordHash,
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          username: user.username,
          systemRole: user.systemRole,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.username = user.username;
        token.systemRole = user.systemRole;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.username = typeof token.username === "string" ? token.username : "";
        session.user.systemRole =
          token.systemRole === "SYSTEM_ADMIN" ? SystemRole.SYSTEM_ADMIN : SystemRole.USER;
      }

      return session;
    },
  },
};

export type AuthUser = {
  id: string;
  name?: string | null;
  username: string;
  systemRole: SystemRole;
};

export type ProjectAccess = {
  user: AuthUser;
  membership: ProjectMembership | null;
  projectRole: ProjectRole | null;
};

export async function getServerAuthSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return null;
  }

  return session.user;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireSystemAdmin() {
  const user = await requireUser();

  if (user.systemRole !== "SYSTEM_ADMIN") {
    redirect("/projects");
  }

  return user;
}
