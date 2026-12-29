import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ProUpsellEmail } from './ProUpsellEmail'

const meta = {
  title: 'Emails/Pro Upsell',
  component: ProUpsellEmail,
  parameters: { layout: 'fullscreen' },
  args: {
    username: 'octocat',
    name: 'Mona Octocat',
    email: 'octocat@example.com',
    proUrl: 'https://gitascii.com/pro',
    editorUrl: 'https://gitascii.com/octocat',
    locale: 'en',
  },
} satisfies Meta<typeof ProUpsellEmail>

export default meta
type Story = StoryObj<typeof meta>

export const NamedRecipient: Story = {}
export const WithoutDisplayName: Story = { args: { name: undefined } }
export const Portuguese: Story = { args: { locale: 'pt' } }
