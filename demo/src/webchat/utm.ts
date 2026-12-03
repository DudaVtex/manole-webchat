// Sale attribution: tags the shopper's orderForm with the chat as its source,
// the same three values and moments as the official VTEX CX widget
// (webchat-template-react, `sendUtm`):
//
//   cx_shopping_assistant              the shopper sends a message
//   cx_shopping_assistant_conv_starter the shopper clicks a quick message on a PDP
//                                      (that message doesn't count as the one above)
//   cx_shopping_assistant_cart         a product goes into the cart from the chat
//
// Each value goes once per page load. It needs the store's orderForm, so it
// only runs inside the store; the Vercel demo has no Manole cart to tag.

import { catalogMode } from './catalog';
import { getValidOrderFormId, getVtexAccount } from './vtexFields';

export const UTM = {
  ASSISTANT: 'cx_shopping_assistant',
  CONV_STARTER: 'cx_shopping_assistant_conv_starter',
  CART: 'cx_shopping_assistant_cart',
} as const;

export type UtmSource = (typeof UTM)[keyof typeof UTM];

type SendUtm = (data: { vtex_account: string; order_form_id: string; utm_source: string }) => boolean;

const sent = new Set<UtmSource>();
const pending = new Set<UtmSource>();

export async function tagOrderForm(source: UtmSource, sendUtm: SendUtm, fallbackAccount?: string): Promise<void> {
  if (sent.has(source) || pending.has(source) || catalogMode() !== 'store') return;
  const account = getVtexAccount() || fallbackAccount;
  if (!account) return;
  pending.add(source);
  try {
    const orderFormId = await getValidOrderFormId();
    if (orderFormId && sendUtm({ vtex_account: account, order_form_id: orderFormId, utm_source: source })) sent.add(source);
  } finally {
    pending.delete(source);
  }
}
