import { readBody, requireAutomation } from '@/features/automation/config'
import { errorResponse, privateHeaders } from '@/features/automation/http'
import { extractClientRateLimitKey, registerClient } from '@/features/automation/oauth'

export async function POST(request: Request) {
  try {
    requireAutomation()
    const clientKey = extractClientRateLimitKey(request)
    return Response.json(
      await registerClient(JSON.parse(await readBody(request, 16384)), clientKey),
      {
        status: 201,
        headers: privateHeaders,
      }
    )
  } catch (error) {
    return errorResponse(error, true)
  }
}
