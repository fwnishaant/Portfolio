"use client";

import { createContext, useContext } from "react";
import type { QualityLevel } from "@/lib/quality";

export const QualityContext = createContext<QualityLevel>("high");
export const MobileContext = createContext(false);

export const useQuality = () => useContext(QualityContext);
export const useIsMobile = () => useContext(MobileContext);
