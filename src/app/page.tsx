import dynamic from "next/dynamic";

const PortfolioScene = dynamic(() => import("@/components/PortfolioScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-emerald-950 text-white">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-400 border-t-transparent" />
      <p className="mt-4 text-sm font-medium tracking-wider text-emerald-200">
        MEMUAT DESA 3D...
      </p>
    </div>
  ),
});

export default function HomePage() {
  return <PortfolioScene />;
}
