# Buyer order API contract

Checkout uses the orders module of the NestJS marketplace API. Both signed-in
buyers and guests can place an order. The server calculates totals from the
catalogue and groups order lines by seller.

## Create an order

`POST /api/orders/` is sent through the shared Axios `API` client. The request
uses the `Idempotency-Key` header. The browser creates that key on the first
submit and reuses it while the normalized request payload stays unchanged.
Any change to the cart, contact details, active delivery fields, payment method,
or comment that changes the normalized request body creates a new key. This
keeps retries for one payload idempotent while allowing a changed order to be
submitted as a new request.

```json
{
  "items": [{ "product_id": 71, "quantity": 2 }],
  "customer": { "name": "Олена Покупець", "location": "Львів" },
  "delivery": { "method": "Самовивіз" },
  "payment_method": "Оплата під час отримання товару",
  "comment": ""
}
```

`delivery.method` is the selected delivery label. For `Самовивіз`, no branch or
address fields are sent. For `Доставка на Нову Пошту`, `city` is required and
the request includes either `warehouse`, or `street` and `home_address` for
courier delivery. `apartment_address`, `entrance`, and `floor` are included
only when supplied.

Item IDs and quantities come from the buyer cart. The frontend will not send an
order while any saved cart item cannot be loaded from the catalog.

## Accepted response

A successful HTTP response must have a JSON object with a non-empty `id` and
`status` equal to `created` or `accepted` (case-insensitive). The frontend
accepts a positive safe integer ID or a non-empty string ID. `total` and
`currency` are optional, but must be provided together; `total` must be a
finite non-negative number or numeric string and `currency` a non-empty string.

```json
{
  "id": "ORDER-842",
  "status": "accepted",
  "total": 25,
  "currency": "UAH"
}
```

The success screen appears only after this response validates. It shows the
order ID and status from the response, and shows a total only when the server
returns both `total` and `currency`. Network errors, non-success HTTP statuses,
and malformed responses keep the form and cart available for retry; retrying
the same payload uses the same idempotency key.
