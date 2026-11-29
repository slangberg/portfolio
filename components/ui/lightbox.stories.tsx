import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Lightbox, LightboxContent, LightboxTrigger } from './lightbox'

/** A self-contained sample image, so the stories don't depend on /public. */
function sample(from: string, to: string, label: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
      </linearGradient>
      <pattern id="d" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.6" fill="white" fill-opacity=".35"/>
      </pattern>
    </defs>
    <rect width="1600" height="1000" fill="url(#g)"/>
    <rect width="1600" height="1000" fill="url(#d)"/>
    <rect x="200" y="200" width="1200" height="600" rx="32" fill="white" fill-opacity=".14" stroke="white" stroke-opacity=".5" stroke-width="3"/>
    <text x="800" y="530" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="96" font-weight="600" fill="white">${label}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const violet = sample('#5957ed', '#00a1c4', 'Screenshot')
const sunset = sample('#f97316', '#db2777', 'Dashboard')
const forest = sample('#059669', '#0369a1', 'Settings')

type DemoProps = {
  src?: string
  alt?: string
  caption?: string
  showCloseButton?: boolean
  defaultOpen?: boolean
}

function LightboxDemo({
  src = violet,
  alt = 'A sample screenshot with a gradient background',
  caption,
  showCloseButton,
  defaultOpen,
}: DemoProps) {
  return (
    <Lightbox defaultOpen={defaultOpen}>
      <LightboxTrigger
        aria-label={`Enlarge: ${alt}`}
        className="block w-72 cursor-zoom-in overflow-hidden border outline-none transition-shadow hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={1600} height={1000} className="block h-auto w-full" />
      </LightboxTrigger>
      <LightboxContent
        src={src}
        alt={alt}
        width={1600}
        height={1000}
        caption={caption}
        showCloseButton={showCloseButton}
      />
    </Lightbox>
  )
}

const meta = {
  title: 'Components/Lightbox',
  component: LightboxDemo,
  subcomponents: { Lightbox, LightboxTrigger, LightboxContent },
  args: {
    alt: 'A sample screenshot with a gradient background',
    showCloseButton: true,
  },
  argTypes: {
    caption: { control: 'text' },
    showCloseButton: { control: 'boolean' },
    src: { control: false },
    defaultOpen: { control: false },
  },
} satisfies Meta<typeof LightboxDemo>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Click the thumbnail to enlarge it. Press Escape, click the backdrop or use
 * the close button to dismiss it; focus returns to the thumbnail.
 */
export const Default: Story = {}

export const WithCaption: Story = {
  args: { caption: 'Project screenshot, captured at 1600 × 1000' },
}

/** Rendered open, so the overlay and image are visible in the docs. */
export const Open: Story = {
  args: { defaultOpen: true, caption: 'Project screenshot' },
  parameters: { docs: { story: { inline: false, iframeHeight: 520 } } },
}

export const NoCloseButton: Story = {
  args: { showCloseButton: false },
}

/** Each thumbnail owns its own lightbox. */
export const Gallery: Story = {
  render: () => (
    <div className="flex flex-wrap items-start justify-center gap-4">
      <LightboxDemo src={violet} alt="Screenshot" caption="Screenshot" />
      <LightboxDemo src={sunset} alt="Dashboard" caption="Dashboard" />
      <LightboxDemo src={forest} alt="Settings" caption="Settings" />
    </div>
  ),
}
