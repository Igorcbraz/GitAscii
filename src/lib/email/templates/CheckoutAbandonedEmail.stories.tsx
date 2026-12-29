import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { CheckoutAbandonedEmail } from './CheckoutAbandonedEmail'

const meta = {
  title: 'Emails/Checkout Abandoned',
  component: CheckoutAbandonedEmail,
  parameters: { layout: 'fullscreen' },
  args: {
    username: 'octocat',
    name: 'Mona Octocat',
    email: 'octocat@example.com',
    proUrl: 'https://gitascii.com/pro',
    locale: 'en',
  },
} satisfies Meta<typeof CheckoutAbandonedEmail>

export default meta
type Story = StoryObj<typeof meta>

export const NamedRecipient: Story = {}
export const WithoutDisplayName: Story = { args: { name: undefined } }
export const Portuguese: Story = { args: { locale: 'pt' } }
