import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateShareCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const p1 = Array.from({ length: 2 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  const p2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `${p1}-${p2}`;
}

export function formatTime(t: string) {
  if (!t) return "";
  let [h, m] = t.split(":");
  const hours = parseInt(h);
  return `${hours % 12 || 12}:${m} ${hours < 12 ? "AM" : "PM"}`;
}

export function formatDate(s: string) {
  if (!s) return "";
  const [y, m, d] = s.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[parseInt(m) - 1]} ${parseInt(d)}`;
}
