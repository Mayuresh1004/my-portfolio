"use client";

import { useEffect, useState } from "react";

const mumbai = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export function MumbaiClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: number;
    function update() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(update, 60000 - current.getTime() % 60000);
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return <time dateTime={now?.toISOString()} className="min-w-[12ch]">
    {now && mumbai.format(now) + " IST"}
  </time>;
}
