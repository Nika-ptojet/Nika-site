import AppShell from '@/components/layout/AppShell';
import AssistantBubble from '@/assistant/AssistantBubble';

export default function ComingSoon({ title }: { title: string }) {
  return (
    <AppShell>
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="font-display text-3xl md:text-4xl">{title}</h1>
        <AssistantBubble screen="info.coming" />
      </div>
    </AppShell>
  );
}
