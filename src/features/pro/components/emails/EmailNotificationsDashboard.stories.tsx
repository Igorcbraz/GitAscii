import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import React from 'react'

import { mockProDashboardApi } from '../../../../../.storybook/proDashboardFixtures'
import { EmailNotificationsDashboard } from './EmailNotificationsDashboard'

const meta: Meta<typeof EmailNotificationsDashboard> = {
  title: 'Pro/Dashboards/EmailNotificationsDashboard',
  component: EmailNotificationsDashboard,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/pro/emails',
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-pitch min-h-screen text-white">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof EmailNotificationsDashboard>

export const Default: Story = { beforeEach: () => mockProDashboardApi('populated') }
export const Empty: Story = { beforeEach: () => mockProDashboardApi('empty') }
export const ServiceError: Story = { beforeEach: () => mockProDashboardApi('error') }
