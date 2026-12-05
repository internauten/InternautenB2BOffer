<!--
User documentation for the Internauten B2B Offer PrestaShop module.
Copyright (c) 2026 die.internauten.ch GmbH
License: MIT
-->

# Internauten B2B Offer

Payment module that adds a "Get Offer" payment method. Customers place the order and it is set to a pending "Awaiting Get Offer" state so you can review and respond with a custom offer.

## Features

- Adds a checkout payment method: Get Offer.
- Creates a pending order in "Awaiting Get Offer" state.
- Can limit the payment method to carts with at least one product without a reseller price (see [Reseller group](#reseller-group)).
- Adds extra order states for your workflow: "Offer accepted" and "Offer rejected" (plus "Offer ordered", only used by orders placed with version 2.0.x).
- Labels the checkout order button "Request offer" while Get Offer is selected.
- Custom order confirmation message for this payment method.
- Replaces the standard order confirmation email (`order_conf`) with an "Offer request" email for orders placed with this payment method.
- Sends custom emails for "Offer accepted", "Offer rejected", and "Offer ordered" with full order details.
- Lets customers order an accepted offer through the regular checkout (with free choice of carrier and payment method) from their order details page or order history, within a configurable number of days after acceptance. The offer prices are kept.
- Cancels rejected offers automatically so their reserved stock is released.
- Suppresses the "order changed" email (`ps_emailalerts`) when products of an offer are edited, except for offers in state "Offer ordered".
- Back office settings for the email template source and debug logging.
- Back office email preview: render any module email with the data of an existing order without sending it.

## Installation

1. Download zip of latest release.
2. In the back office: Modules -> Module Manager -> Load module.
3. Go to module settings.
4. In Payment -> Preferences, set the group restrictions to the customer groups that can request offers, and check the currency restrictions.
   ![Set group restrictions in Payment -> Preferences](assets/groups.png)

The "Get Offer" payment option is only shown for currencies enabled for this module in Payment -> Preferences.

## Usage

1. Customer selects "Get Offer" at checkout and completes the order.
2. The order is created with status "Awaiting Get Offer" and the customer receives the "Offer request" email.
3. You review the order and switch it to "Offer accepted" or "Offer rejected" in the order status dropdown. The customer receives the matching email.
4. A rejected offer is then set to the standard "Canceled" status automatically (without a further email), which releases its reserved stock.
5. For accepted offers, see [Place accepted offer](#place-accepted-offer).

Note: Uninstalling the module keeps the custom order states so historical orders remain readable.

## Place accepted offer

When an order has the status "Offer accepted", the logged-in customer sees a "Place accepted offer now" button on the order details page and an "Order offer" link in the order history of their account.

The offer can only be ordered within the number of days set in "Offer validity (days)", counted from the date the order was set to "Offer accepted". After that, the order details page shows an expiry notice and the order history shows "Offer expired" instead of the link. A value of 0 disables the limit.

Clicking the button:

1. Verifies that the order belongs to the customer, was placed with this module, matches the order's secure key, is in "Offer accepted" state, and has not expired.
2. Creates a new cart with the products, quantities, and addresses of the offer. For each product, a specific price bound to this cart pins the offer's unit price excl. tax (including prices changed in the back office). Order-level cart rules of the offer are added again if they are still valid.
3. Sets the offer to "Canceled" (without email) to release its reserved stock, because the checkout stock check does not take the offer's own reservation into account.
4. Redirects the customer to the regular checkout. Carrier, shipping costs, and payment method are chosen there; shipping costs are recalculated.
5. When the order is placed, the offer is linked to the new order (table `internautenb2boffer_checkout`) and the customer receives the `offer_ordered` email instead of the order confirmation (`order_conf`). Attachments of the order confirmation, such as the invoice, are kept. The email links to the terms of service page (CMS page set in Shop Parameters -> Order Settings). Other emails of the payment method are not affected.

If the customer leaves the checkout, the cancelled offer stays orderable while it is valid: clicking the button again reuses the same cart. The stock is no longer reserved in the meantime. Once ordered, the offer's order details page links to the new order.

If the cart cannot be created, the order details page shows a warning asking the customer to contact support.

### Order history (theme change required)

The order history template (`customer/history.tpl`) has no module hook. The module adds the data to each presented order via `actionPresentOrder`; the theme has to display it. Add this to the order actions in `themes/<theme>/templates/customer/history.tpl` (or a child theme override):

```smarty
{if isset($order.internautenb2boffer)}
  {if $order.internautenb2boffer.place_offer_url}
    <a href="{$order.internautenb2boffer.place_offer_url}">{$order.internautenb2boffer.label}</a>
  {else}
    <span class="text-muted">{$order.internautenb2boffer.label}</span>
  {/if}
{/if}
```

`$order.internautenb2boffer` only exists for orderable or expired offers of this module that belong to the logged-in customer. `label` is already translated ("Order offer" or "Offer expired").

## Configuration

Back Office: Modules -> Module Manager -> Get Offer -> Configure.

| Setting | Configuration key | Default | Description |
|---|---|---|---|
| Use module email templates | `INTERNAUTENB2BOFFER_MODULE_MAIL_TPL` | Module | Controls where the `offer_request` template is loaded from. See [Email templates](#email-templates). |
| Offer validity (days) | `INTERNAUTENB2BOFFER_OFFER_VALIDITY_DAYS` | 30 | Days after acceptance during which an accepted offer can be ordered. 0 = no limit. See [Place accepted offer](#place-accepted-offer). |
| Enable debug logs | `INTERNAUTENB2BOFFER_DEBUG_LOGS` | Disabled | Writes module debug traces to the back office logs. |

### Reseller group

Select the customer group whose specific prices are your reseller prices. Get Offer is then only available if at least one product in the cart has no such price. With "None" (default) it is always available.

- Counted: specific prices assigned explicitly to this group (including those from catalog price rules) that match product or combination, shop, currency, country, date range, and minimum quantity.
- Not counted: prices for all groups, for single customers or carts, and group or category percentage discounts.

If every product has a reseller price, the customer needs another active payment method.

### Email preview

The "Email preview" panel on the configuration page renders an email with the data of an existing order. No email is sent.

| Field | Description |
|---|---|
| Order | One of the latest 100 orders placed with this module. |
| Template | `offer_request`, `offer_accepted`, `offer_rejected`, or `offer_ordered`. |
| Format | HTML or text version of the template. |
| Language | Language used for the template and the order data. Defaults to the language of the order. |

The template is resolved like a real email (theme overrides first, then the module, with language fallback to the shop default and English). The resolved file path is shown above the preview. The HTML preview is displayed in a sandboxed iframe; the shop logo is loaded by URL instead of being embedded.

## Hooks

The module registers the following hooks on installation:

| Hook | Purpose |
|---|---|
| `paymentOptions` | Adds the "Get Offer" payment option at checkout (only for allowed currencies). |
| `actionFrontControllerSetMedia` | Loads the script that changes the order button label in the checkout. Added in version 3.2.0 by `upgrade/upgrade-3.2.0.php`. |
| `paymentReturn` | Shows the custom confirmation message on the order confirmation page. |
| `displayOrderDetail` | Shows the "Place accepted offer now" button (or an expiry notice) on the customer's order details page for orders in "Offer accepted" state. |
| `actionPresentOrder` | Adds `$order.internautenb2boffer` (order link or expiry label) to presented orders, used by the order history template. |
| `actionEmailSendBefore` | Replaces the `order_conf` email with `offer_request` for orders placed with this module, replaces it with `offer_ordered` for orders placed from an offer, and blocks `order_changed` for offers in state "Awaiting Get Offer", "Offer accepted", "Offer rejected", or "Canceled". |
| `actionOrderStatusPostUpdate` | Sends the `offer_accepted` or `offer_rejected` email when the order status changes accordingly. |
| `actionOrderHistoryAddAfter` | Sets a rejected offer to "Canceled" right after "Offer rejected" is saved, to release reserved stock. |
| `actionValidateOrder` | Links an order placed from an offer checkout cart to the offer and sends the `offer_ordered` email if "Get Offer" was chosen again (otherwise `actionEmailSendBefore` does). Added in version 3.0.0 by `upgrade/upgrade-3.0.0.php`. |

`displayOrderDetail` was added in version 1.0.7 and is registered for existing installations by `upgrade/upgrade-1.0.7.php`. `actionPresentOrder` and the offer validity setting were added in version 1.3.0 by `upgrade/upgrade-1.3.0.php`. `actionOrderHistoryAddAfter` and the "Offer ordered" state were added in version 2.0.0 by `upgrade/upgrade-2.0.0.php`, which also cancels offers that were already rejected.

`actionEmailSendBefore` must run before mail transport modules (e.g. `internautengraph`) that send the email within this hook and stop the core flow. Otherwise the customer receives the standard "Order confirmation" instead of the "Offer request". The module therefore moves itself to the first position of this hook on installation and when upgrading to 1.0.8. If you reorder the hook in Design -> Positions, keep this module first.

If you transplant or unhook any of these hooks in Design -> Positions, the related feature stops working.

## Debug logging toggle

The module contains debug logs guarded by configuration key `INTERNAUTENB2BOFFER_DEBUG_LOGS`.

Back Office toggle: Modules -> Module Manager -> Get Offer -> Configure -> Enable debug logs.

Or direct in DB:
- Enable logging:
   ```sql
   UPDATE ps_configuration SET value = '1' WHERE name = 'INTERNAUTENB2BOFFER_DEBUG_LOGS';
   ```
- Disable logging:
   ```sql
   UPDATE ps_configuration SET value = '0' WHERE name = 'INTERNAUTENB2BOFFER_DEBUG_LOGS';
   ```
- If missing (older install), create it once:
   ```sql
   INSERT INTO ps_configuration (name, value, date_add, date_upd)
   VALUES ('INTERNAUTENB2BOFFER_DEBUG_LOGS', '1', NOW(), NOW())
   ON DUPLICATE KEY UPDATE value = '1', date_upd = NOW();
   ```

All log entries are prefixed with `[internautenb2boffer]` and can be viewed in Back Office -> Advanced Parameters -> Logs.

## Email templates

This module ships the following email templates in the module folder:

- `mails/en/offer_request.html`
- `mails/en/offer_request.txt`
- `mails/en/offer_accepted.html`
- `mails/en/offer_accepted.txt`
- `mails/en/offer_rejected.html`
- `mails/en/offer_rejected.txt`
- `mails/en/offer_ordered.html`
- `mails/en/offer_ordered.txt`
- `mails/de/offer_request.html`
- `mails/de/offer_request.txt`
- `mails/de/offer_accepted.html`
- `mails/de/offer_accepted.txt`
- `mails/de/offer_rejected.html`
- `mails/de/offer_rejected.txt`
- `mails/de/offer_ordered.html`
- `mails/de/offer_ordered.txt`
- `mails/fr/offer_request.html`
- `mails/fr/offer_request.txt`
- `mails/fr/offer_accepted.html`
- `mails/fr/offer_accepted.txt`
- `mails/fr/offer_rejected.html`
- `mails/fr/offer_rejected.txt`
- `mails/fr/offer_ordered.html`
- `mails/fr/offer_ordered.txt`
- `mails/it/offer_request.html`
- `mails/it/offer_request.txt`
- `mails/it/offer_accepted.html`
- `mails/it/offer_accepted.txt`
- `mails/it/offer_rejected.html`
- `mails/it/offer_rejected.txt`
- `mails/it/offer_ordered.html`
- `mails/it/offer_ordered.txt`

| Email | Sent when | Template source |
|---|---|---|
| `offer_request` | Order is placed with "Get Offer" (replaces `order_conf`) | Depends on "Use module email templates" |
| `offer_accepted` | Order status changes to "Offer accepted" | Always the module path |
| `offer_rejected` | Order status changes to "Offer rejected" | Always the module path |
| `offer_ordered` | Customer completes the checkout for an accepted offer (replaces `order_conf`) | Always the module path |

The HTML templates are plain, hand-written table layouts with inline styles (no MJML output, no external images or fonts). All languages share the same structure, so a change in one template can be copied to the others by only translating the texts.

### Theme overrides

For templates loaded from the module path, PrestaShop first looks in the active theme (and its parent theme), so you can override them without changing the module:

- `themes/<active_theme>/modules/internautenb2boffer/mails/<lang>/offer_request.html`
- `themes/<active_theme>/modules/internautenb2boffer/mails/<lang>/offer_request.txt`
- `themes/<active_theme>/modules/internautenb2boffer/mails/<lang>/offer_accepted.html`
- `themes/<active_theme>/modules/internautenb2boffer/mails/<lang>/offer_accepted.txt`
- `themes/<active_theme>/modules/internautenb2boffer/mails/<lang>/offer_rejected.html`
- `themes/<active_theme>/modules/internautenb2boffer/mails/<lang>/offer_rejected.txt`
- `themes/<active_theme>/modules/internautenb2boffer/mails/<lang>/offer_ordered.html`
- `themes/<active_theme>/modules/internautenb2boffer/mails/<lang>/offer_ordered.txt`

If "Use module email templates" is set to "Theme / Default", `offer_request` is resolved like a core email instead: first `themes/<active_theme>/mails/<lang>/`, then the shop's `mails/<lang>/` folder, and finally the module's `mails/` folder as fallback. The following paths apply in that case:

- `themes/<active_theme>/mails/<lang>/offer_request.html`
- `themes/<active_theme>/mails/<lang>/offer_request.txt`

## Template variables

You can use the following placeholders in `offer_request`, `offer_accepted`, `offer_rejected`, and `offer_ordered` templates:

**Common (HTML and TXT)**

- `{firstname}`
- `{lastname}`
- `{shop_name}`
- `{shop_url}`
- `{order_name}`
- `{date}`
- `{payment}`
- `{carrier}`
- `{total_paid}`
- `{history_url}`
- `{terms_url}`
- `{total_products}`
- `{total_discounts}`
- `{total_wrapping}`
- `{total_shipping}`
- `{total_tax_paid}`

Prices of line items, discounts, and the subtotals `{total_products}`, `{total_discounts}`, `{total_wrapping}`, and `{total_shipping}` are always excluding tax, independent of the customer group's tax display setting. `{total_tax_paid}` is the tax amount and `{total_paid}` the total including tax. For `offer_request`, the module replaces the corresponding core `order_conf` values with these, so all three emails show the same figures.

`{products}` and `{products_txt}` contain these columns per line, all taken from the prices stored on the order line:

| Column | Calculation |
|---|---|
| RRP incl. VAT | Regular catalog price excl. tax (product price + combination impact, without any specific prices) x (1 + tax rate of the order line) |
| Unit price | Reduced price excl. tax (`unit_price_tax_excl`) |
| Margin | Regular price excl. tax - reduced price excl. tax, per unit |
| Quantity | Ordered quantity |
| Total price | Line total excl. tax |

**HTML-only**

- `{products}`
- `{discounts}`
- `{delivery_block_html}`
- `{invoice_block_html}`

**TXT-only**

- `{products_txt}`
- `{discounts_txt}`
- `{delivery_block_txt}`
- `{invoice_block_txt}`
