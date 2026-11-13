import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from "next/headers"

const secretKey = process.env.SESSION_SECRET

if(!secretKey){
    throw new Error("SESSION_SECRET is not defined. ")
}

const encodedKey = new TextEncoder().encode(secretKey)

export async function createSession(userId: string) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    const session = await new SignJWT({})
        .setProtectedHeader({ alg: "HS256"})
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(encodedKey);

    const cookiesStore = await cookies()
    cookiesStore.set('session', session, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        expires: expiresAt,
        sameSite: 'lax',
        path: '/'
    })
}

export async function verifySession() {
    const cookieStore = await cookies();
    const cookie = cookieStore.get("session")?.value;

    if (!cookie) {
        return null;
    }

    try {
        const { payload } = await jwtVerify(cookie, encodedKey, {
            algorithms: ["HS256"],
        });

        return {
            userId: payload.sub,
        };
    } catch {
        return null;
    }
}

export async function deleteSession() {
    const cookieStore = await cookies();

    cookieStore.delete("session");
}

export const deletSession = deleteSession;