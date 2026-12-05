"use client";

import { useEffect, useState } from "react";

export function ClearCartOnMount() {
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (!cleared) {
      localStorage.removeItem("cart");
      setCleared(true);
    }
  }, [cleared]);

  return null;
}
