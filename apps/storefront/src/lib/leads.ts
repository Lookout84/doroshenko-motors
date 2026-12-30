export type LeadInput =
  | { type: 'callback'; customer_name?: string; customer_phone: string }
  | { type: 'restock'; customer_phone: string; product_handle: string }

/** Надсилає звернення в Medusa; кидає помилку, якщо його не збережено. */
export async function sendLead(input: LeadInput): Promise<void> {
  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new Error(`Leads API ${response.status}`)
}
