import bcrypt from "bcryptjs";
import {
  getServerSession,
  type NextAuthOptions,
  type Profile,
} from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

if (Boolean(googleClientId) !== Boolean(googleClientSecret)) {
  throw new Error(
    "Set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable Google sign-in.",
  );
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function hasVerifiedGoogleEmail(profile: Profile | undefined) {
  return Boolean(
    profile &&
      "email_verified" in profile &&
      profile.email_verified === true,
  );
}

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    name: "Email and password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = credentials?.email?.trim().toLowerCase();
      const password = credentials?.password;
      if (!email || !password) return null;

      await connectDb();
      const user = await User.findOne({ email });
      if (!user?.passwordHash || user.isBlocked) return null;
      if (!(await bcrypt.compare(password, user.passwordHash))) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
      };
    },
  }),
];

if (googleClientId && googleClientSecret) {
  providers.push(
    GoogleProvider({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    }),
  );
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/?auth=login", error: "/?auth=login" },
  providers,
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") return true;
      if (!user.email || !hasVerifiedGoogleEmail(profile)) return false;

      await connectDb();
      const email = user.email.trim().toLowerCase();
      let existingUser = await User.findOne({ email });

      if (!existingUser) {
        const adminEmails = (process.env.ADMIN_EMAILS || "")
          .split(",")
          .map((value) => value.trim().toLowerCase());
        try {
          existingUser = await User.create({
            name: user.name?.trim() || email.split("@")[0],
            email,
            role: adminEmails.includes(email) ? "admin" : "user",
          });
        } catch (error) {
          if (!isDuplicateKeyError(error)) throw error;
          existingUser = await User.findOne({ email });
        }
      }

      if (!existingUser || existingUser.isBlocked) return false;
      user.id = existingUser.id;
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
};

export async function currentUserId() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  await connectDb();
  const user = await User.findById(userId).select("isBlocked").lean();
  return user && !user.isBlocked ? userId : null;
}
