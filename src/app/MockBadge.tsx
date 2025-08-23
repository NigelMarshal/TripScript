"use client";
export default function MockBadge() {
  if (process.env.NEXT_PUBLIC_MOCKS !== "true") return null;
  return (
    <div className="fixed bottom-3 right-3 rounded bg-amber-500/20 border border-amber-500 px-2 py-1 text-xs text-amber-200">
      MOCK MODE
    </div>
  );
}
