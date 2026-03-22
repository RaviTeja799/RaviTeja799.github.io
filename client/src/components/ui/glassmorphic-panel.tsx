import * as React from "react"

import { cn } from "@/lib/utils"

export interface GlassmorphicPanelProps
  extends React.HTMLAttributes<HTMLDivElement> {
  opacity?: number
  blur?: number
  borderAlpha?: number
}

const GlassmorphicPanel = React.forwardRef<
  HTMLDivElement,
  GlassmorphicPanelProps
>(
  (
    {
      className,
      opacity = 0.5,
      blur = 14,
      borderAlpha = 0.12,
      style,
      ...props
    },
    ref
  ) => {
    const clampedOpacity = Math.max(0.48, Math.min(0.55, opacity))
    const clampedBlur = Math.max(0, Math.min(blur, 20))
    const clampedBorderAlpha = Math.max(0.11, Math.min(0.14, borderAlpha))

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-xl",
          className
        )}
        style={{
          backgroundColor: `rgba(10, 20, 40, ${clampedOpacity})`,
          backdropFilter: `blur(${clampedBlur}px)`,
          WebkitBackdropFilter: `blur(${clampedBlur}px)`,
          border: `1px solid rgba(0, 255, 255, ${clampedBorderAlpha})`,
          boxShadow: `0 0 20px rgba(0, 255, 255, ${clampedBorderAlpha * 0.5})`,
          ...style,
        }}
        {...props}
      />
    )
  }
)
GlassmorphicPanel.displayName = "GlassmorphicPanel"

const GlassmorphicPanelHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
GlassmorphicPanelHeader.displayName = "GlassmorphicPanelHeader"

const GlassmorphicPanelTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight text-cyan-50",
      className
    )}
    {...props}
  />
))
GlassmorphicPanelTitle.displayName = "GlassmorphicPanelTitle"

const GlassmorphicPanelDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm text-cyan-200/70", className)}
    {...props}
  />
))
GlassmorphicPanelDescription.displayName = "GlassmorphicPanelDescription"

const GlassmorphicPanelContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
GlassmorphicPanelContent.displayName = "GlassmorphicPanelContent"

const GlassmorphicPanelFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
GlassmorphicPanelFooter.displayName = "GlassmorphicPanelFooter"

export {
  GlassmorphicPanel,
  GlassmorphicPanelHeader,
  GlassmorphicPanelTitle,
  GlassmorphicPanelDescription,
  GlassmorphicPanelContent,
  GlassmorphicPanelFooter,
}