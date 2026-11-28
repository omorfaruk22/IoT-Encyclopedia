import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { MessageActions } from "@/components/admin/message-actions";
import { Badge, Card } from "@/components/ui/primitives";
import { listContactMessages, listNewsletterSubscribers } from "@/lib/data/admin";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages" };

export default async function AdminMessagesPage() {
  await requirePageSession("editor");
  const [messages, subscribers] = await Promise.all([listContactMessages(), listNewsletterSubscribers()]);

  return (
    <div>
      <AdminPageHeader
        title="Messages & newsletter"
        description="Contact-form submissions and email subscribers. Contact messages contain no attachments by design."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {messages.length === 0 ? (
            <Card className="p-8 text-center text-[12.5px] ink-muted">No messages yet.</Card>
          ) : (
            messages.map((message) => (
              <Card key={message._id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[12.5px] font-bold">{message.subject}</p>
                    <p className="text-[11px] ink-muted">
                      {message.name} · {message.email} · {formatDate(message.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge tone={message.status === "new" ? "warning" : message.status === "archived" ? "neutral" : "success"}>
                      {message.status}
                    </Badge>
                    <MessageActions id={message._id} status={message.status} />
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[12px] leading-relaxed ink-muted">{message.message}</p>
                <a href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`} className="mt-2 inline-block text-[11px] font-semibold text-brand-600 hover:underline">
                  Reply by email →
                </a>
              </Card>
            ))
          )}
        </div>

        <Card className="h-fit p-4">
          <h2 className="text-[12.5px] font-bold">Newsletter subscribers ({subscribers.length})</h2>
          <ul className="mt-2 max-h-[60vh] space-y-1 overflow-y-auto text-[11.5px] scrollbar-thin">
            {subscribers.map((subscriber) => (
              <li key={subscriber._id} className="flex items-center justify-between gap-2 border-b border-[var(--border)] py-1 last:border-0">
                <span className="truncate">{subscriber.email}</span>
                <span className="shrink-0 text-[10px] ink-muted">{subscriber.source}</span>
              </li>
            ))}
            {subscribers.length === 0 ? <li className="text-[11.5px] ink-muted">No subscribers yet.</li> : null}
          </ul>
        </Card>
      </div>
    </div>
  );
}
