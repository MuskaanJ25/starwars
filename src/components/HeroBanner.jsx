import { MessageSquareMore, Milestone, Satellite } from 'lucide-react';

function HeroBanner({ workspace, connected, totalChannels, totalMessages }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-holo-500/30 bg-gradient-to-br from-holo-700/70 via-void-900 to-void-900 p-6 shadow-lg shadow-holo-700/20 md:p-8">
      <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-crawl-500/20 blur-3xl" />
      <p className="text-base font-semibold uppercase tracking-[0.2em] text-crawl-500">HoloNet Slack Archive</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-5xl">Star Wars Command Console</h1>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-holo-100">
        Your Slack channels are remapped into a galactic communications view with channel intel and recent message transmissions.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl bg-white/10 p-4 backdrop-blur">
          <div className="flex items-center gap-2 text-crawl-400">
            <Satellite className="h-5 w-5" />
            <span className="text-base">Workspace</span>
          </div>
          <p className="mt-2 text-lg font-semibold text-white">{workspace || 'Unknown Sector'}</p>
        </div>
        <div className="rounded-xl bg-white/10 p-4 backdrop-blur">
          <div className="flex items-center gap-2 text-crawl-400">
            <Milestone className="h-5 w-5" />
            <span className="text-base">Channels</span>
          </div>
          <p className="mt-2 text-lg font-semibold text-white">{totalChannels}</p>
        </div>
        <div className="rounded-xl bg-white/10 p-4 backdrop-blur">
          <div className="flex items-center gap-2 text-crawl-400">
            <MessageSquareMore className="h-5 w-5" />
            <span className="text-base">Messages</span>
          </div>
          <p className="mt-2 text-lg font-semibold text-white">{totalMessages}</p>
        </div>
      </div>

      <p className="mt-5 text-base text-saber-400">
        {connected ? 'Live Slack connection established.' : 'Demo mode active until Slack token is configured.'}
      </p>
    </section>
  );
}

export default HeroBanner;
