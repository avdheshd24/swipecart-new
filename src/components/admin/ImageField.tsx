"use client";
import { useState } from "react";
import ImageUploader from "./ImageUploader";
/** Single-image uploader that submits its URL with a regular <form>. */
export default function ImageField({ name, initial, label }: { name: string; initial?: string | null; label?: string }) {
  const [v, setV] = useState<string[]>(initial ? [initial] : []);
  return <><ImageUploader value={v} onChange={setV} multiple={false} label={label} /><input type="hidden" name={name} value={v[0] ?? ""} /></>;
}
