import { Clock3, Hash, MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

function ChannelCard({ channel }) {
  return (
    <article className="h-full rounded-2xl border border-holo-500/25 bg-white/5 p-5 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:shadow-holo-600/20">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-base font-semibold text-crawl-400">
            <Hash className="h-4 w-4" />
            {channel.name}
          </p>
          <p className="mt-1 text-base text-holo-100/90">{channel.topic}</p>
        </div>
        <span className="rounded-full bg-holo-500/20 px-3 py-1 text-base font-semibold text-holo-100">
          {channel.messageCount}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {channel.messages.map((message) => {
          const parsedTs = Number.parseFloat(message.ts);
          const validDate = Number.isNaN(parsedTs) ? null : new Date(parsedTs * 1000);
          return (
            <div key={message.id} className="rounded-xl bg-void-900/60 p-3">
              <p className="text-base text-white">{message.text}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-base text-holo-100/80">
                <span className="flex items-center gap-1">
                  <MessageCircle className="h-4 w-4" />
                  {message.username}
                </span>
                {validDate && (
                  <span className="flex items-center gap-1">
                    <Clock3 className="h-4 w-4" />
                    {formatDistanceToNow(validDate, { addSuffix: true })}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

export default ChannelCard;
