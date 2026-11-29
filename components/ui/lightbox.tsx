"use client"

import * as React from "react"
import Image from "next/image"
import { cn } from "cn"
import { Dialog as LightboxPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

function Lightbox({
  ...props
}: React.ComponentProps<typeof LightboxPrimitive.Root>) {
  return <LightboxPrimitive.Root data-slot="lightbox" {...props} />
}

function LightboxTrigger({
  ...props
}: React.ComponentProps<typeof LightboxPrimitive.Trigger>) {
  return <LightboxPrimitive.Trigger data-slot="lightbox-trigger" {...props} />
}

function LightboxClose({
  ...props
}: React.ComponentProps<typeof LightboxPrimitive.Close>) {
  return <LightboxPrimitive.Close data-slot="lightbox-close" {...props} />
}

function LightboxOverlay({
  className,
  ...props
}: React.ComponentProps<typeof LightboxPrimitive.Overlay>) {
  return (
    <LightboxPrimitive.Overlay
      data-slot="lightbox-overlay"
      className={cn(
        "fixed inset-0 z-50 cursor-zoom-out bg-black/80 duration-200 supports-backdrop-filter:backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

type LightboxContentProps = Omit<
  React.ComponentProps<typeof LightboxPrimitive.Content>,
  "children"
> & {
  /** Image URL. Local paths are optimized by next/image. */
  src: string
  /** Describes the image. Also used as the dialog's accessible name. */
  alt: string
  /** Intrinsic pixel size of `src`, used to reserve space and keep the aspect ratio. */
  width: number
  height: number
  /** Visible caption under the image. */
  caption?: React.ReactNode
  showCloseButton?: boolean
}

/**
 * The enlarged image, centered over a dimmed backdrop. Click outside, press
 * Escape or use the close button to dismiss it; focus returns to the trigger.
 */
function LightboxContent({
  className,
  src,
  alt,
  width,
  height,
  caption,
  showCloseButton = true,
  ...props
}: LightboxContentProps) {
  return (
    <LightboxPrimitive.Portal data-slot="lightbox-portal">
      <LightboxOverlay />
      <LightboxPrimitive.Content
        data-slot="lightbox-content"
        // The image describes itself, so there is no separate description.
        aria-describedby={undefined}
        className={cn(
          "fixed inset-0 z-50 m-auto h-fit w-fit max-w-[calc(100vw-2rem)] outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        <LightboxPrimitive.Title className="sr-only">{alt}</LightboxPrimitive.Title>
        {/* Sized from the aspect ratio, not the image's intrinsic width, so it
            fills the viewport (minus room for the close button and caption). */}
        <figure
          className="m-0 flex flex-col items-center gap-3"
          style={{
            width: `min(calc(100vw - 2rem), calc((100dvh - 9rem) * ${width / height}), ${width}px)`,
          }}
        >
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={`min(calc(100vw - 2rem), ${width}px)`}
            quality={85}
            loading="eager"
            className="h-auto w-full bg-muted shadow-2xl ring-1 ring-white/10"
          />
          {caption && (
            <figcaption className="max-w-prose text-center text-sm text-white/80">
              {caption}
            </figcaption>
          )}
        </figure>
        {showCloseButton && (
          <LightboxPrimitive.Close data-slot="lightbox-close" asChild>
            <Button
              variant="secondary"
              size="icon-sm"
              className="absolute -top-11 right-0 rounded-full bg-white/15 text-white hover:bg-white/25 hover:text-white"
            >
              <XIcon />
              <span className="sr-only">Close</span>
            </Button>
          </LightboxPrimitive.Close>
        )}
      </LightboxPrimitive.Content>
    </LightboxPrimitive.Portal>
  )
}

export { Lightbox, LightboxTrigger, LightboxClose, LightboxContent }
