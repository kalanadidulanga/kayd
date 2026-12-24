"use client";

import { useEffect, useState } from "react";

// The first page is simply there. Every page after it fades in.
let visited = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const [feed] = useState(() => visited);
  useEffect(() => {
    visited = true;
  }, []);
  return <div className={feed ? "arrive" : undefined}>{children}</div>;
}
