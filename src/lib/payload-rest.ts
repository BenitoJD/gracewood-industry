import config from '@payload-config'
import { handleEndpoints } from 'payload'
import { formatAdminURL } from 'payload/shared'
import type { NextRequest } from 'next/server'

/**
 * Static routes such as `app/api/leads/route.ts` take precedence over Payload's catch-all REST
 * route (`app/(payload)/api/[...slug]/route.ts`). Payload's `REST_*` helpers resolve the endpoint
 * from the catch-all `slug` param, which does not exist in a static route, so we build the explicit
 * endpoint path ourselves and delegate to `handleEndpoints` instead.
 *
 * Used for non-POST methods on collections that also have custom public POST form endpoints
 * (Leads, Applications) so the Payload admin UI's list/search/bulk REST calls keep working.
 */
export function payloadRestFor(path: `/${string}`) {
  return (request: NextRequest) =>
    handleEndpoints({
      config,
      path: formatAdminURL({ apiRoute: '/api', path }),
      request,
    })
}
