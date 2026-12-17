"use client";
/** Delete-style button that runs a server action after confirmation. */
export default function ConfirmButton({ action, id, label = "Delete", message = "Are you sure?" }: { action: (id: string) => Promise<unknown>; id: string; label?: string; message?: string }) {
  return <button type="button" onClick={() => confirm(message) && action(id)} className="text-xs font-semibold text-rose-600">{label}</button>;
}
