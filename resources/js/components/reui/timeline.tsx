import * as React from "react"
import { cn } from "@/lib/utils"

interface TimelineContextValue {
  orientation: "vertical" | "horizontal"
}

const TimelineContext = React.createContext<TimelineContextValue>({
  orientation: "vertical",
})

function useTimeline() {
  return React.useContext(TimelineContext)
}

const Timeline = React.forwardRef<
  HTMLOListElement,
  React.HTMLAttributes<HTMLOListElement> & {
    orientation?: "vertical" | "horizontal"
    defaultValue?: number
  }
>(({ className, orientation = "vertical", children, ...props }, ref) => {
  return (
    <TimelineContext.Provider value={{ orientation }}>
      <ol
        ref={ref}
        className={cn(
          "group/timeline relative",
          orientation === "vertical" && "space-y-0",
          className
        )}
        data-orientation={orientation}
        {...props}
      >
        {children}
      </ol>
    </TimelineContext.Provider>
  )
})
Timeline.displayName = "Timeline"

const TimelineItem = React.forwardRef<
  HTMLLIElement,
  React.HTMLAttributes<HTMLLIElement> & {
    step?: number
  }
>(({ className, step, children, ...props }, ref) => (
  <li
    ref={ref}
    className={cn(
      "relative flex gap-4 pb-8 last:pb-0",
      className
    )}
    data-step={step}
    {...props}
  >
    {children}
  </li>
))
TimelineItem.displayName = "TimelineItem"

const TimelineHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-start gap-4", className)}
    {...props}
  />
))
TimelineHeader.displayName = "TimelineHeader"

const TimelineSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    state?: "done" | "current" | "todo"
  }
>(({ className, state = "todo", ...props }, ref) => {
  const colors = {
    done: "bg-success",
    current: "bg-primary",
    todo: "bg-border",
  }
  return (
    <div
      ref={ref}
      className={cn(
        "absolute left-[11px] top-6 h-full w-0.5",
        colors[state],
        className
      )}
      {...props}
    />
  )
})
TimelineSeparator.displayName = "TimelineSeparator"

const TimelineIndicator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    state?: "done" | "current" | "todo"
  }
>(({ className, state = "todo", children, ...props }, ref) => {
  const styles = {
    done: "flex size-6 shrink-0 items-center justify-center rounded-full bg-success text-white text-[13px]",
    current: "flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-white text-[13px]",
    todo: "flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-border text-[13px] text-text-muted",
  }
  return (
    <div
      ref={ref}
      className={cn("relative z-10", styles[state], className)}
      {...props}
    >
      {children}
    </div>
  )
})
TimelineIndicator.displayName = "TimelineIndicator"

const TimelineDate = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-[13px] text-text-muted",
      className
    )}
    {...props}
  />
))
TimelineDate.displayName = "TimelineDate"

const TimelineTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h4
    ref={ref}
    className={cn("text-sm font-medium", className)}
    {...props}
  />
))
TimelineTitle.displayName = "TimelineTitle"

const TimelineContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("mt-2 ml-10 min-w-0", className)}
    {...props}
  />
))
TimelineContent.displayName = "TimelineContent"

export {
  Timeline,
  TimelineItem,
  TimelineHeader,
  TimelineSeparator,
  TimelineIndicator,
  TimelineDate,
  TimelineTitle,
  TimelineContent,
}
