"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  AUTH_BROADCAST_CHANNEL,
  SIGN_OUT_MESSAGE,
} from "@/lib/auth-broadcast";

export function AuthBroadcastListener() {
  const router = useRouter();

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
    const handleMessage = (event: MessageEvent<{ type?: string }>) => {
      if (event.data?.type === SIGN_OUT_MESSAGE) {
        router.replace("/");
      }
    };

    channel.addEventListener("message", handleMessage);
    return () => {
      channel.removeEventListener("message", handleMessage);
      channel.close();
    };
  }, [router]);

  return null;
}
