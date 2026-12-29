import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { OnboardingNudgeEmail } from './OnboardingNudgeEmail'

const meta = {
  title: 'Emails/Onboarding Nudge',
  component: OnboardingNudgeEmail,
  parameters: { layout: 'fullscreen' },
  args: {
    username: 'octocat',
    name: 'Mona Octocat',
    email: 'octocat@example.com',
    editorUrl: 'https://gitascii.com/octocat',
    templatesUrl: 'https://gitascii.com/templates',
    locale: 'en',
  },
} satisfies Meta<typeof OnboardingNudgeEmail>

export default meta
type Story = StoryObj<typeof meta>

export const NamedRecipient: Story = {}
export const WithoutDisplayName: Story = { args: { name: undefined } }
export const Portuguese: Story = { args: { locale: 'pt' } }
