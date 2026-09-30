import {
  cn,
} from "./shared/utils/cn";

export default function App() {
  const isActive = true;

  return (
    <main className="min-h-screen bg-white p-8">
      <button
        className={cn(
          "rounded-lg px-4 py-2 font-medium",
          "bg-gray-200 text-gray-700",
          isActive && "bg-green-700 text-white",
        )}
      >
        HERITIA Admin
      </button>
    </main>
  );
}