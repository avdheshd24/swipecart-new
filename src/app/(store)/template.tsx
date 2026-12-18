/** Re-mounts on every navigation, so each screen slides in like a native app (phones only; see .app-screen). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="app-screen">{children}</div>;
}
