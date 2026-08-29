import {
  Timeline,
  TimelineItem,
  TimelineHeader,
  TimelineSeparator,
  TimelineIndicator,
  TimelineDate,
  TimelineTitle,
  TimelineContent,
} from '@/components/reui/timeline';
import FileThumb from '@/components/FileThumb';

interface StepFile {
  url: string;
  name: string;
  is_image: boolean;
}

interface Step {
  label: string;
  date?: string | null;
  note?: string | null;
  contentLink?: string | null;
  files?: StepFile[];
}

interface StatusTimelineProps {
  steps: Step[];
  currentStatus: string;
  order: string[];
}

function getState(label: string, currentStatus: string, order: string[]): 'done' | 'current' | 'todo' | 'skip' {
  const pos = order.indexOf(label);
  const currentPos = order.indexOf(currentStatus);
  if (currentStatus === 'Ditolak') return pos === 0 ? 'done' : 'skip';
  if (pos < currentPos) return 'done';
  if (pos === currentPos) return 'current';
  return 'todo';
}

function getIndicatorContent(state: 'done' | 'current' | 'todo') {
  switch (state) {
    case 'done':
      return '✓';
    case 'current':
      return '●';
    case 'todo':
      return '○';
  }
}

export default function StatusTimeline({ steps, currentStatus, order }: StatusTimelineProps) {
  return (
    <Timeline className="w-full">
      {steps.map((step, index) => {
        const state = getState(step.label, currentStatus, order);
        if (state === 'skip') return null;
        const isLast = index === steps.length - 1;
        const showSeparator = !isLast;
        const displayState = state as 'done' | 'current' | 'todo';

        return (
          <TimelineItem key={step.label} step={index + 1}>
            <TimelineHeader>
              {showSeparator && <TimelineSeparator state={displayState} />}
              <TimelineIndicator state={displayState}>
                {getIndicatorContent(displayState)}
              </TimelineIndicator>
              <div className="flex-1 min-w-0">
                <TimelineTitle className={displayState === 'todo' ? 'text-text-muted' : ''}>
                  {step.label}
                </TimelineTitle>
                {step.date && (
                  <TimelineDate className="mt-0.5">{step.date}</TimelineDate>
                )}
              </div>
            </TimelineHeader>
            {(step.note || step.contentLink || (step.files && step.files.length > 0)) && (
              <TimelineContent>
                {step.note && (
                  <p className="break-words text-sm leading-relaxed text-text-secondary">
                    {step.note}
                  </p>
                )}
                {step.contentLink && (
                  <a
                    href={step.contentLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block max-w-full break-words text-sm font-medium text-primary hover:underline"
                  >
                    {step.contentLink}
                  </a>
                )}
                {step.files && step.files.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {step.files.map((f) => (
                      <li key={f.url}>
                        <FileThumb file={f} />
                      </li>
                    ))}
                  </ul>
                )}
              </TimelineContent>
            )}
          </TimelineItem>
        );
      })}
    </Timeline>
  );
}
