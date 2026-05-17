import type { SystemRole } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      username: string;
      systemRole: SystemRole;
    };
  }

  interface User {
    username: string;
    systemRole: SystemRole;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username?: string;
    systemRole?: SystemRole;
  }
}
