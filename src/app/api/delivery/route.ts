import { NextRequest, NextResponse } from 'next/server';

import type { TDirectoryEntry, TDirectoryKind } from '@/server/delivery';

const methods = {
  cities: ['Address', 'getCities'],
  warehouses: ['AddressGeneral', 'getWarehouses'],
  streets: ['AddressGeneral', 'getStreet'],
} as const satisfies Record<TDirectoryKind, readonly [string, string]>;

function isDirectoryKind(value: string | null): value is TDirectoryKind {
  return value === 'cities' || value === 'warehouses' || value === 'streets';
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const kind = params.get('kind');
  const city = params.get('city') ?? '';
  if (
    !isDirectoryKind(kind) ||
    (kind !== 'cities' &&
      !/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(city))
  ) {
    return NextResponse.json(
      { error: 'Некоректний запит довідника.' },
      { status: 400 }
    );
  }
  const apiKey = process.env.NOVA_POSHTA_API_KEY;
  if (!apiKey)
    return NextResponse.json(
      { error: 'Довідник доставки недоступний.' },
      { status: 503 }
    );

  const [modelName, calledMethod] = methods[kind];
  try {
    const response = await fetch('https://api.novaposhta.ua/v2.0/json/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        modelName,
        calledMethod,
        methodProperties:
          kind === 'cities' ? { FindByString: 'Львів' } : { CityRef: city },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('Directory unavailable');
    const data = await response.json();
    if (!data.success || !Array.isArray(data.data))
      throw new Error('Invalid directory');
    const entries: TDirectoryEntry[] = data.data.map(
      (item: { Ref?: unknown; Description?: unknown }) => {
        if (
          typeof item?.Ref !== 'string' ||
          typeof item.Description !== 'string'
        )
          throw new Error('Invalid entry');
        return { ref: item.Ref, name: item.Description };
      }
    );
    return NextResponse.json(entries, {
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600' },
    });
  } catch {
    return NextResponse.json(
      { error: 'Сервіс доставки тимчасово недоступний.' },
      { status: 502 }
    );
  }
}
