
export default function DashboardLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F6F1]">
      <div className="text-center">
        <p className="font-[family-name:var(--font-cormorant)] text-4xl tracking-[0.12em] text-[#382C27]">
          VESTRA
        </p>

        <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-[#907968]">
          Preparing your style universe...
        </p>

        <div className="mx-auto mt-6 h-px w-24 overflow-hidden bg-[#E7DFD5]">
          <div className="h-full w-1/2 animate-pulse bg-[#907968]" />
        </div>
      </div>
    </main>
  );
}
