"use client";

import { BookOpen } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export function CourseCover({ src, sizes }: { src: string; sizes: string }) {
  const [failedSource, setFailedSource] = useState("");
  if (!src || failedSource === src) return <BookOpen size={42} aria-hidden="true"/>;
  return <Image src={src} alt="" fill sizes={sizes} unoptimized={!src.startsWith("/")} onError={() => setFailedSource(src)}/>;
}
