import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Loader2, Radio } from 'lucide-react';
import HeroBanner from './components/HeroBanner';
import ChannelCard from './components/ChannelCard';

function App() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const loadSlackData = async () => {
    setStatus('loading');
    setError('');
    try {
      const response = await fetch('/api/slack/overview');
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Could not load Slack overview.');
      }
      setData(payload);
      setStatus('ready');
    } catch (err) {
      setError(err.message || 'Unknown error');
      setStatus('error');
    }
  };

  useEffect(() => {
    loadSlackData();
  }, []);

  const totalMessages = useMemo(() => {
    if (!data?.channels) return 0;
    return data.channels.reduce((count, channel) => count + channel.messageCount, 0);
  }, [data]);

  return (
    <main className="min-h-screen bg-void-900 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(77,161,255,0.2),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(107,232,143,0.12),_transparent_45%)]" />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-5 md:py-10">
        <HeroBanner
          workspace={data?.workspace}
          connected={Boolean(data?.connected)}
          totalChannels={data?.channels?.length || 0}
          totalMessages={totalMessages}
        />

        {status === 'loading' && (
          <section className="mt-6 rounded-2xl border border-holo-500/30 bg-white/5 p-6 text-center backdrop-blur">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-crawl-500" />
            <p className="mt-3 text-base text-holo-100">Scanning comm channels from your Slack sector...</p>
          </section>
        )}

        {status === 'error' && (
          <section className="mt-6 rounded-2xl border border-red-300/40 bg-red-950/30 p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-1 h-6 w-6 text-red-300" />
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-red-100">Transmission Failed</h2>
                <p className="mt-1 text-base text-red-200/90">{error}</p>
                <button
                  type="button"
                  onClick={loadSlackData}
                  className="mt-4 min-h-[44px] min-w-[44px] rounded-lg bg-red-300 px-5 py-2 text-base font-semibold text-red-950 transition-all hover:brightness-110 active:scale-[0.98]"
                >
                  Retry Sync
                </button>
              </div>
            </div>
          </section>
        )}

        {status === 'ready' && data && (
          <section className="mt-6">
            {!data.connected && (
              <div className="mb-5 rounded-2xl border border-crawl-500/30 bg-crawl-500/10 p-5">
                <div className="flex items-start gap-3">
                  <Radio className="mt-1 h-5 w-5 text-crawl-500" />
                  <p className="text-base text-crawl-400">
                    {data.guidance || 'Slack is not connected. Showing demo transmissions.'}
                  </p>
                </div>
              </div>
            )}

            {data.channels.length === 0 ? (
              <div className="rounded-2xl border border-holo-500/30 bg-white/5 p-6 text-center">
                <p className="text-base text-holo-100">No channels found in this quadrant yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.channels.map((channel, index) => (
                  <motion.div
                    key={channel.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.06 }}
                  >
                    <ChannelCard channel={channel} />
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default App;
