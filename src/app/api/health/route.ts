import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ status: 'ok', service: 'gracewood-industry', time: new Date().toISOString() })
}
